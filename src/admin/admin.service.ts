import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  // Dashboard - Estatísticas gerais
  async getDashboardStats() {
    const [
      totalUsers,
      totalDrivers,
      totalRides,
      activeRides,
      completedRides,
      totalPayments,
      completedPayments,
      totalRevenue,
      avgRating
    ] = await Promise.all([
      // Usuários totais
      this.prisma.user.count(),
      
      // Motoristas ativos
      this.prisma.user.count({
        where: { 
          role: 'DRIVER',
          driverProfile: { isActive: true }
        }
      }),
      
      // Corridas totais
      this.prisma.ride.count(),
      
      // Corridas ativas
      this.prisma.ride.count({
        where: {
          status: {
            notIn: ['COMPLETED', 'CANCELLED']
          }
        }
      }),
      
      // Corridas completadas
      this.prisma.ride.count({
        where: { status: 'COMPLETED' }
      }),
      
      // Pagamentos totais
      this.prisma.payment.count(),
      
      // Pagamentos completados
      this.prisma.payment.count({
        where: { status: 'CAPTURED' }
      }),
      
      // Revenue total (soma dos fees da plataforma)
      this.prisma.payment.aggregate({
        where: { status: 'CAPTURED' },
        _sum: { platformFee: true }
      }),
      
      // Rating médio geral
      this.prisma.rating.aggregate({
        _avg: { score: true }
      })
    ]);

    return {
      users: {
        total: totalUsers,
        drivers: totalDrivers,
        clients: totalUsers - totalDrivers
      },
      rides: {
        total: totalRides,
        active: activeRides,
        completed: completedRides,
        completionRate: totalRides ? ((completedRides / totalRides) * 100).toFixed(1) : 0
      },
      payments: {
        total: totalPayments,
        completed: completedPayments,
        successRate: totalPayments ? ((completedPayments / totalPayments) * 100).toFixed(1) : 0
      },
      revenue: {
        total: totalRevenue._sum.platformFee || 0,
        currency: 'BRL'
      },
      avgRating: avgRating._avg.score ? Number(avgRating._avg.score.toFixed(1)) : 0
    };
  }

  // Listar todas as corridas com filtros
  async getAllRides(page = 1, limit = 20, status?: string, clientId?: string, driverId?: string) {
    const skip = (page - 1) * limit;
    
    const where: any = {};
    if (status) where.status = status;
    if (clientId) where.clientId = clientId;
    if (driverId) where.driverId = driverId;

    const [rides, total] = await Promise.all([
      this.prisma.ride.findMany({
        where,
        include: {
          client: {
            select: { id: true, name: true, email: true }
          },
          driver: {
            select: { id: true, name: true, email: true }
          },
          payments: {
            select: { id: true, status: true, amount: true }
          },
          ratings: true
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      this.prisma.ride.count({ where })
    ]);

    return {
      rides,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  // Listar todos os usuários
  async getAllUsers(page = 1, limit = 20, role?: string) {
    const skip = (page - 1) * limit;
    
    const where: any = {};
    if (role) where.role = role;

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        include: {
          driverProfile: {
            include: {
              towTypes: true
            }
          },
          _count: {
            select: {
              clientRides: true,
              driverRides: true,
              ratingsGiven: true,
              ratingsReceived: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      this.prisma.user.count({ where })
    ]);

    return {
      users,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  // Relatório financeiro
  async getFinancialReport(startDate?: string, endDate?: string) {
    const where: any = { status: 'CAPTURED' };
    
    if (startDate) {
      where.createdAt = { gte: new Date(startDate) };
    }
    if (endDate) {
      where.createdAt = { ...where.createdAt, lte: new Date(endDate) };
    }

    const [payments, summary] = await Promise.all([
      this.prisma.payment.findMany({
        where,
        include: {
          ride: {
            include: {
              client: { select: { id: true, name: true } },
              driver: { select: { id: true, name: true } }
            }
          },
          payouts: true
        },
        orderBy: { createdAt: 'desc' }
      }),
      this.prisma.payment.aggregate({
        where,
        _sum: {
          amount: true,
          platformFee: true,
          driverAmount: true
        },
        _count: true
      })
    ]);

    return {
      payments,
      summary: {
        totalTransactions: summary._count,
        totalVolume: summary._sum.amount || 0,
        platformRevenue: summary._sum.platformFee || 0,
        driverPayouts: summary._sum.driverAmount || 0,
        averageTransaction: summary._count ? 
          ((summary._sum.amount || 0) / summary._count).toFixed(2) : 0
      }
    };
  }

  // Estatísticas de performance dos motoristas
  async getDriverPerformance(page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const drivers = await this.prisma.user.findMany({
      where: { 
        role: 'DRIVER',
        driverProfile: { isActive: true }
      },
      include: {
        driverProfile: true,
        driverLocation: true,
        _count: {
          select: {
            driverRides: true
          }
        }
      },
      skip,
      take: limit
    });

    const driversWithStats = await Promise.all(
      drivers.map(async (driver) => {
        const [completedRides, avgRating, totalEarnings] = await Promise.all([
          this.prisma.ride.count({
            where: {
              driverId: driver.id,
              status: 'COMPLETED'
            }
          }),
          this.prisma.rating.aggregate({
            where: { toUserId: driver.id },
            _avg: { score: true }
          }),
          this.prisma.payout.aggregate({
            where: {
              driverId: driver.id,
              status: 'COMPLETED'
            },
            _sum: { amount: true }
          })
        ]);

        return {
          ...driver,
          stats: {
            totalRides: driver._count.driverRides,
            completedRides,
            avgRating: avgRating._avg.score ? Number(avgRating._avg.score.toFixed(1)) : 0,
            totalEarnings: totalEarnings._sum.amount || 0,
            isOnline: driver.isOnline,
            isAvailable: driver.driverLocation?.isActive || false
          }
        };
      })
    );

    return driversWithStats;
  }

  // Usuários mais ativos
  async getTopUsers(limit = 10) {
    const [topClients, topDrivers] = await Promise.all([
      // Clientes com mais corridas
      this.prisma.user.findMany({
        where: { role: 'CLIENT' },
        include: {
          _count: {
            select: { clientRides: true }
          }
        },
        orderBy: {
          clientRides: { _count: 'desc' }
        },
        take: limit
      }),
      
      // Motoristas com mais corridas completadas
      this.prisma.user.findMany({
        where: { role: 'DRIVER' },
        include: {
          _count: {
            select: { driverRides: true }
          }
        },
        orderBy: {
          driverRides: { _count: 'desc' }
        },
        take: limit
      })
    ]);

    return {
      topClients: topClients.map(client => ({
        ...client,
        totalRides: client._count.clientRides
      })),
      topDrivers: topDrivers.map(driver => ({
        ...driver,
        totalRides: driver._count.driverRides
      }))
    };
  }

  // Métricas em tempo real
  async getRealTimeMetrics() {
    const [onlineDrivers, activeRides, pendingPayments, recentActivity] = await Promise.all([
      // Motoristas online agora
      this.prisma.user.count({
        where: {
          role: 'DRIVER',
          isOnline: true
        }
      }),
      
      // Corridas ativas agora
      this.prisma.ride.count({
        where: {
          status: {
            in: ['ACCEPTED', 'ENROUTE', 'ARRIVED', 'LOADING', 'IN_TRANSIT']
          }
        }
      }),
      
      // Pagamentos pendentes
      this.prisma.payment.count({
        where: { status: 'PENDING' }
      }),
      
      // Atividade das últimas 24h
      this.prisma.ride.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
          }
        }
      })
    ]);

    return {
      onlineDrivers,
      activeRides,
      pendingPayments,
      recentActivity,
      timestamp: new Date().toISOString()
    };
  }

  // ========== CRUD DE CLIENTES ==========

  // Listar todos os clientes
  async getAllClients(page: number = 1, limit: number = 20, search?: string, status?: string) {
    const skip = (page - 1) * limit;
    
    const where: any = {
      role: 'CLIENTE'
    };

    // Filtro por texto (nome, email, telefone)
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } }
      ];
    }

    // Filtro por status (ativo/inativo)
    if (status) {
      where.isActive = status === 'active';
    }

    const [clients, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          isOnline: true,
          createdAt: true,
          updatedAt: true,
          clientRides: {
            select: {
              id: true,
              status: true,
              createdAt: true
            },
            orderBy: { createdAt: 'desc' },
            take: 1
          },
          _count: {
            select: {
              clientRides: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      }),
      this.prisma.user.count({ where })
    ]);

    return {
      clients: clients.map(client => ({
        ...client,
        totalRides: client._count.clientRides,
        lastRide: client.clientRides[0] || null,
        status: client.isOnline ? 'active' : 'inactive'
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  // Criar novo cliente
  async createClient(clientData: any) {
    const { name, email, phone, cpf, password = '123456' } = clientData;
    
    // Verificar se email já existe
    const existingUser = await this.prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      throw new Error('Email já está em uso');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const client = await this.prisma.user.create({
      data: {
        name,
        email,
        phone,
        password: hashedPassword,
        role: 'CLIENTE',
        isOnline: false
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        isOnline: true,
        createdAt: true
      }
    });

    return {
      message: 'Cliente criado com sucesso',
      client
    };
  }

  // Atualizar cliente
  async updateClient(clientId: number, clientData: any) {
    const { name, email, phone, cpf } = clientData;

    // Verificar se cliente existe
    const existingClient = await this.prisma.user.findFirst({
      where: { 
        id: clientId,
        role: 'CLIENTE'
      }
    });

    if (!existingClient) {
      throw new Error('Cliente não encontrado');
    }

    // Verificar se novo email já existe (se for diferente do atual)
    if (email && email !== existingClient.email) {
      const emailExists = await this.prisma.user.findUnique({
        where: { email }
      });

      if (emailExists) {
        throw new Error('Email já está em uso');
      }
    }

    const updatedClient = await this.prisma.user.update({
      where: { id: clientId },
      data: {
        ...(name && { name }),
        ...(email && { email }),
        ...(phone && { phone })
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        isOnline: true,
        updatedAt: true
      }
    });

    return {
      message: 'Cliente atualizado com sucesso',
      client: updatedClient
    };
  }

  // Ativar/Bloquear cliente
  async toggleClientStatus(clientId: number, isActive: boolean) {
    const client = await this.prisma.user.findFirst({
      where: { 
        id: clientId,
        role: 'CLIENTE'
      }
    });

    if (!client) {
      throw new Error('Cliente não encontrado');
    }

    const updatedClient = await this.prisma.user.update({
      where: { id: clientId },
      data: { isOnline: isActive },
      select: {
        id: true,
        name: true,
        email: true,
        isOnline: true,
        updatedAt: true
      }
    });

    return {
      message: `Cliente ${isActive ? 'ativado' : 'bloqueado'} com sucesso`,
      client: updatedClient
    };
  }

  // ========== GESTÃO DE STATUS DAS CORRIDAS ==========

  // Atualizar status da corrida
  async updateRideStatus(rideId: number, statusData: any) {
    const { status, reason, location } = statusData;

    // Verificar se corrida existe
    const existingRide = await this.prisma.ride.findUnique({
      where: { id: rideId },
      include: {
        client: { select: { id: true, name: true, email: true } },
        driver: { select: { id: true, name: true, email: true } }
      }
    });

    if (!existingRide) {
      throw new Error('Corrida não encontrada');
    }

    // Validar transição de status
    const validTransitions: Record<string, string[]> = {
      'REQUESTED': ['DISPATCHING', 'CANCELLED'],
      'DISPATCHING': ['ACCEPTED', 'CANCELLED'],
      'ACCEPTED': ['ENROUTE', 'CANCELLED'],
      'ENROUTE': ['ARRIVED', 'CANCELLED'],
      'ARRIVED': ['LOADING', 'CANCELLED'],
      'LOADING': ['IN_TRANSIT', 'CANCELLED'],
      'IN_TRANSIT': ['DELIVERED', 'CANCELLED'],
      'DELIVERED': ['COMPLETED'],
      'COMPLETED': [], // Estado final
      'CANCELLED': [] // Estado final
    };

    const currentStatus = existingRide.status;
    const allowedNextStatuses = validTransitions[currentStatus] || [];

    if (!allowedNextStatuses.includes(status)) {
      throw new Error(`Transição inválida: de ${currentStatus} para ${status}`);
    }

    // Atualizar corrida
    const updatedRide = await this.prisma.ride.update({
      where: { id: rideId },
      data: {
        status,
        updatedAt: new Date(),
        ...(location && {
          // Atualizar localização se fornecida
          originLat: location.originLat,
          originLng: location.originLng,
          destinationLat: location.destinationLat,
          destinationLng: location.destinationLng
        })
      },
      include: {
        client: { select: { id: true, name: true, email: true } },
        driver: { select: { id: true, name: true, email: true } }
      }
    });

    // Log da mudança de status (aqui poderia ser uma tabela separada para histórico)
    console.log(`🚦 Status da corrida ${rideId} alterado: ${currentStatus} → ${status} ${reason ? `(${reason})` : ''}`);

    return {
      message: 'Status da corrida atualizado com sucesso',
      ride: updatedRide,
      statusChanged: {
        from: currentStatus,
        to: status,
        reason,
        timestamp: new Date()
      }
    };
  }

  // Histórico de status da corrida (simulado - em produção seria uma tabela separada)
  async getRideStatusHistory(rideId: number) {
    const ride = await this.prisma.ride.findUnique({
      where: { id: rideId },
      include: {
        client: { select: { name: true } },
        driver: { select: { name: true } }
      }
    });

    if (!ride) {
      throw new Error('Corrida não encontrada');
    }

    // Simulação de histórico (em produção seria uma tabela separada)
    const history = [
      {
        id: 1,
        rideId,
        status: 'REQUESTED',
        timestamp: ride.createdAt,
        reason: 'Corrida solicitada pelo cliente',
        updatedBy: ride.client?.name || 'Cliente'
      },
      {
        id: 2,
        rideId,
        status: ride.status,
        timestamp: ride.updatedAt,
        reason: 'Status atual',
        updatedBy: 'Admin'
      }
    ];

    return {
      rideId,
      currentStatus: ride.status,
      history
    };
  }

  // Cancelar corrida (admin)
  async cancelRide(rideId: number, reason: string) {
    const ride = await this.prisma.ride.findUnique({
      where: { id: rideId },
      include: {
        client: { select: { id: true, name: true } },
        driver: { select: { id: true, name: true } },
        payments: { where: { status: { not: 'CANCELLED' } } }
      }
    });

    if (!ride) {
      throw new Error('Corrida não encontrada');
    }

    if (ride.status === 'COMPLETED') {
      throw new Error('Não é possível cancelar uma corrida já completada');
    }

    if (ride.status === 'CANCELLED') {
      throw new Error('Corrida já está cancelada');
    }

    // Cancelar corrida
    const cancelledRide = await this.prisma.ride.update({
      where: { id: rideId },
      data: {
        status: 'CANCELLED',
        updatedAt: new Date()
      },
      include: {
        client: { select: { name: true, email: true } },
        driver: { select: { name: true, email: true } }
      }
    });

    // Se houver pagamentos, processá-los (estorno)
    if (ride.payments.length > 0) {
      for (const payment of ride.payments) {
        if (payment.status === 'AUTHORIZED' || payment.status === 'CAPTURED') {
          // Aqui seria o estorno automático
          console.log(`💳 Processando estorno do pagamento ${payment.id}`);
        }
      }
    }

    console.log(`❌ Corrida ${rideId} cancelada pelo admin. Motivo: ${reason}`);

    return {
      message: 'Corrida cancelada com sucesso',
      ride: cancelledRide,
      cancellation: {
        reason,
        cancelledBy: 'Admin',
        timestamp: new Date()
      }
    };
  }
}
