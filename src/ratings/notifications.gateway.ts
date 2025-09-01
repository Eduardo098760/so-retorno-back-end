import { WebSocketGateway, WebSocketServer, SubscribeMessage, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class NotificationsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;
  
  private readonly logger = new Logger(NotificationsGateway.name);
  private connectedUsers = new Map<string, string>(); // socketId -> userId

  constructor(private jwtService: JwtService) {}

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth.token || client.handshake.headers.authorization?.split(' ')[1];
      
      if (!token) {
        client.disconnect();
        return;
      }

      const payload = await this.jwtService.verifyAsync(token);
      const userId = payload.sub;
      
      this.connectedUsers.set(client.id, userId);
      client.join(`user_${userId}`);
      
      this.logger.log(`🔌 User ${userId} connected via socket ${client.id}`);
      
      // Notificar conexão bem-sucedida
      client.emit('connected', { userId, message: 'Conectado com sucesso!' });
      
    } catch (error) {
      this.logger.error('Invalid token on connection', error);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const userId = this.connectedUsers.get(client.id);
    if (userId) {
      this.connectedUsers.delete(client.id);
      this.logger.log(`❌ User ${userId} disconnected (socket ${client.id})`);
    }
  }

  // Notificar nova corrida para motoristas
  notifyNewRide(rideData: any, targetDriverIds: string[]) {
    targetDriverIds.forEach(driverId => {
      this.server.to(`user_${driverId}`).emit('new_ride', {
        type: 'NEW_RIDE',
        data: rideData,
        timestamp: new Date().toISOString()
      });
    });
    
    this.logger.log(`📢 Nova corrida notificada para ${targetDriverIds.length} motoristas`);
  }

  // Notificar mudança de status da corrida
  notifyRideStatusUpdate(rideId: string, status: string, clientId: string, driverId?: string) {
    const notification = {
      type: 'RIDE_STATUS_UPDATE',
      data: {
        rideId,
        status,
        message: this.getStatusMessage(status)
      },
      timestamp: new Date().toISOString()
    };

    // Notificar cliente
    this.server.to(`user_${clientId}`).emit('ride_update', notification);
    
    // Notificar motorista se existir
    if (driverId) {
      this.server.to(`user_${driverId}`).emit('ride_update', notification);
    }
    
    this.logger.log(`🚗 Status da corrida ${rideId} atualizado: ${status}`);
  }

  // Notificar atualizações de pagamento
  notifyPaymentUpdate(paymentData: any, userId: string) {
    this.server.to(`user_${userId}`).emit('payment_update', {
      type: 'PAYMENT_UPDATE',
      data: paymentData,
      timestamp: new Date().toISOString()
    });
    
    this.logger.log(`💳 Pagamento atualizado para usuário ${userId}`);
  }

  // Notificar localização de motorista (para cliente)
  notifyDriverLocation(clientId: string, driverLocation: any) {
    this.server.to(`user_${clientId}`).emit('driver_location', {
      type: 'DRIVER_LOCATION',
      data: driverLocation,
      timestamp: new Date().toISOString()
    });
  }

  // Notificar matching encontrado
  notifyMatchFound(clientId: string, driverId: string, rideData: any) {
    // Para cliente
    this.server.to(`user_${clientId}`).emit('match_found', {
      type: 'MATCH_FOUND',
      data: {
        driverId,
        ride: rideData,
        message: 'Motorista encontrado! Aguardando confirmação...'
      },
      timestamp: new Date().toISOString()
    });

    // Para motorista
    this.server.to(`user_${driverId}`).emit('ride_request', {
      type: 'RIDE_REQUEST',
      data: rideData,
      timestamp: new Date().toISOString()
    });
    
    this.logger.log(`🎯 Match encontrado: Cliente ${clientId} ↔ Motorista ${driverId}`);
  }

  // Notificar avaliação recebida
  notifyRatingReceived(userId: string, ratingData: any) {
    this.server.to(`user_${userId}`).emit('rating_received', {
      type: 'RATING_RECEIVED',
      data: ratingData,
      timestamp: new Date().toISOString()
    });
    
    this.logger.log(`⭐ Avaliação recebida pelo usuário ${userId}`);
  }

  // Mensagem customizada para diferentes status
  private getStatusMessage(status: string): string {
    const messages = {
      'ACCEPTED': 'Motorista aceitou sua corrida!',
      'ENROUTE': 'Motorista está a caminho!',
      'ARRIVED': 'Motorista chegou no local!',
      'LOADING': 'Carregando seu veículo...',
      'IN_TRANSIT': 'Em trânsito para o destino',
      'DELIVERED': 'Veículo entregue no destino!',
      'COMPLETED': 'Corrida finalizada com sucesso!',
      'CANCELLED': 'Corrida cancelada'
    };
    
    return messages[status] || `Status atualizado: ${status}`;
  }

  // Listar usuários conectados (para admin)
  getConnectedUsers() {
    const users = Array.from(this.connectedUsers.values());
    return {
      total: users.length,
      users
    };
  }

  // Enviar notificação para todos os usuários (para admin)
  broadcastToAll(message: any) {
    this.server.emit('broadcast', {
      type: 'BROADCAST',
      data: message,
      timestamp: new Date().toISOString()
    });
    
    this.logger.log(`📢 Broadcast enviado para todos os usuários conectados`);
  }

  @SubscribeMessage('ping')
  handlePing(client: Socket) {
    client.emit('pong', { 
      message: 'pong',
      timestamp: new Date().toISOString()
    });
  }

  @SubscribeMessage('join_room')
  handleJoinRoom(client: Socket, room: string) {
    client.join(room);
    client.emit('room_joined', { room });
    this.logger.log(`Socket ${client.id} joined room: ${room}`);
  }
}
