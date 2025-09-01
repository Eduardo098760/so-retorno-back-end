import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

interface DriverWithDistance {
  id: string;
  name: string;
  email: string;
  phone: string;
  distance: number;
  rating: number;
  completedRides: number;
  driverProfile: {
    vehicle: string;
    license: string;
    towTypes: { towType: string }[];
  };
  driverLocation: {
    latitude: number;
    longitude: number;
    isActive: boolean;
  };
}

@Injectable()
export class MatchingService {
  constructor(private prisma: PrismaService) {}

  /**
   * Calcula a distância entre duas coordenadas usando a fórmula de Haversine
   */
  private calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371; // Raio da Terra em km
    const dLat = this.deg2rad(lat2 - lat1);
    const dLng = this.deg2rad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distância em km
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }

  /**
   * Encontra motoristas compatíveis para uma corrida
   */
  async findCompatibleDrivers(
    towType: string,
    originLat: number,
    originLng: number,
    maxRadius: number = 50 // raio máximo em km
  ): Promise<DriverWithDistance[]> {
    // Buscar motoristas online que atendem o tipo de guincho
    const drivers = await this.prisma.user.findMany({
      where: {
        role: 'DRIVER',
        isOnline: true,
        driverProfile: {
          isActive: true,
          towTypes: {
            some: {
              towType: towType
            }
          }
        },
        driverLocation: {
          isActive: true
        }
      },
      include: {
        driverProfile: {
          include: {
            towTypes: true
          }
        },
        driverLocation: true,
        driverRides: {
          where: {
            status: 'COMPLETED'
          }
        },
        ratingsReceived: true
      }
    });

    // Calcular distância e métricas para cada motorista
    const driversWithDistance: DriverWithDistance[] = drivers
      .map(driver => {
        if (!driver.driverLocation) return null;

        const distance = this.calculateDistance(
          originLat,
          originLng,
          driver.driverLocation.latitude,
          driver.driverLocation.longitude
        );

        // Filtrar por raio máximo
        if (distance > maxRadius) return null;

        // Calcular rating médio
        const totalRating = driver.ratingsReceived.reduce((sum, rating) => sum + rating.score, 0);
        const avgRating = driver.ratingsReceived.length > 0 ? totalRating / driver.ratingsReceived.length : 0;

        return {
          id: driver.id.toString(),
          name: driver.name,
          email: driver.email,
          phone: driver.phone || '',
          distance: Math.round(distance * 100) / 100, // 2 casas decimais
          rating: Math.round(avgRating * 100) / 100,
          completedRides: driver.driverRides.length,
          driverProfile: {
            vehicle: driver.driverProfile?.vehicle || '',
            license: driver.driverProfile?.license || '',
            towTypes: driver.driverProfile?.towTypes || []
          },
          driverLocation: {
            latitude: driver.driverLocation.latitude,
            longitude: driver.driverLocation.longitude,
            isActive: driver.driverLocation.isActive
          }
        };
      })
      .filter(driver => driver !== null) as DriverWithDistance[];

    // Ordenar por critérios de prioridade:
    // 1. Distância (mais próximo primeiro)
    // 2. Rating (melhor avaliação)
    // 3. Experiência (mais corridas concluídas)
    return driversWithDistance.sort((a, b) => {
      // Prioridade 1: Distância
      if (Math.abs(a.distance - b.distance) > 1) { // diferença > 1km
        return a.distance - b.distance;
      }
      
      // Prioridade 2: Rating
      if (Math.abs(a.rating - b.rating) > 0.5) { // diferença > 0.5 estrelas
        return b.rating - a.rating;
      }
      
      // Prioridade 3: Experiência
      return b.completedRides - a.completedRides;
    });
  }

  /**
   * Executa o matching e registra logs
   */
  async executeMatching(rideId: number): Promise<DriverWithDistance[]> {
    const ride = await this.prisma.ride.findUnique({
      where: { id: rideId }
    });

    if (!ride || !ride.originLat || !ride.originLng) {
      throw new Error('Corrida não encontrada ou sem coordenadas');
    }

    const compatibleDrivers = await this.findCompatibleDrivers(
      ride.towType,
      ride.originLat,
      ride.originLng
    );

    // Registrar logs de matching
    if (compatibleDrivers.length > 0) {
      await this.prisma.matchingLog.createMany({
        data: compatibleDrivers.map(driver => ({
          rideId: rideId,
          driverId: parseInt(driver.id),
          distance: driver.distance,
          status: 'SENT',
          notificationSent: false,
          responded: false,
          accepted: false
        }))
      });
    }

    return compatibleDrivers;
  }

  /**
   * Registra que uma notificação foi enviada
   */
  async markNotificationSent(rideId: number, driverId: number): Promise<void> {
    await this.prisma.matchingLog.updateMany({
      where: {
        rideId: rideId,
        driverId: driverId
      },
      data: {
        status: 'SENT'
      }
    });
  }

  /**
   * Registra resposta do motorista
   */
  async markDriverResponse(rideId: number, driverId: number, accepted: boolean, responseTimeSeconds?: number): Promise<void> {
    await this.prisma.matchingLog.updateMany({
      where: {
        rideId: rideId,
        driverId: driverId
      },
      data: {
        status: accepted ? 'ACCEPTED' : 'REJECTED',
        responseTime: responseTimeSeconds
      }
    });
  }

  /**
   * Estatísticas de matching para um motorista
   */
  async getDriverMatchingStats(driverId: number) {
    const stats = await this.prisma.matchingLog.aggregate({
      where: { driverId },
      _count: {
        _all: true
      },
      _avg: {
        distance: true,
        responseTime: true
      }
    });

    const acceptanceRate = await this.prisma.matchingLog.findMany({
      where: { 
        driverId,
        status: { in: ['ACCEPTED', 'REJECTED'] }
      }
    });

    const accepted = acceptanceRate.filter(log => log.status === 'ACCEPTED').length;
    const total = acceptanceRate.length;

    return {
      totalNotifications: stats._count._all || 0,
      averageDistance: Math.round((stats._avg.distance || 0) * 100) / 100,
      averageResponseTime: Math.round((stats._avg.responseTime || 0) * 100) / 100,
      acceptanceRate: total > 0 ? Math.round((accepted / total) * 100) : 0
    };
  }
}
