import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateRatingDto } from './dto/create-rating.dto';

@Injectable()
export class RatingsService {
  private readonly logger = new Logger(RatingsService.name);

  constructor(private prisma: PrismaService) {}

  async createRating(createRatingDto: CreateRatingDto, fromUserId: number) {
    const { rideId, toUserId, score, comment } = createRatingDto;

    // Verificar se a corrida existe e está completa
    const ride = await this.prisma.ride.findUnique({
      where: { id: rideId },
      include: {
        client: true,
        driver: true
      }
    });

    if (!ride) {
      throw new NotFoundException('Corrida não encontrada');
    }

    if (ride.status !== 'COMPLETED') {
      throw new BadRequestException('Só é possível avaliar corridas completadas');
    }

    // Verificar se o usuário tem permissão para avaliar
    if (fromUserId !== ride.clientId && fromUserId !== ride.driverId) {
      throw new BadRequestException('Usuário não tem permissão para avaliar esta corrida');
    }

    // Verificar se não existe avaliação duplicada
    const existingRating = await this.prisma.rating.findUnique({
      where: {
        rideId_fromUserId_toUserId: {
          rideId,
          fromUserId,
          toUserId
        }
      }
    });

    if (existingRating) {
      throw new BadRequestException('Avaliação já existe para esta corrida');
    }

    const rating = await this.prisma.rating.create({
      data: {
        rideId,
        fromUserId,
        toUserId,
        score,
        comment
      },
      include: {
        fromUser: {
          select: { id: true, name: true, role: true }
        },
        toUser: {
          select: { id: true, name: true, role: true }
        },
        ride: {
          select: { id: true, status: true }
        }
      }
    });

    this.logger.log(`⭐ Nova avaliação criada: ${rating.id} - Score: ${score}/5 - De: ${ride.client.name} Para: ${ride.driver?.name}`);

    return rating;
  }

  async getRatingsByUser(userId: number) {
    return this.prisma.rating.findMany({
      where: {
        OR: [
          { fromUserId: userId },
          { toUserId: userId }
        ]
      },
      include: {
        fromUser: {
          select: { id: true, name: true, role: true }
        },
        toUser: {
          select: { id: true, name: true, role: true }
        },
        ride: {
          select: { id: true, status: true, createdAt: true }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
  }

  async getRatingsByRide(rideId: number) {
    return this.prisma.rating.findMany({
      where: { rideId },
      include: {
        fromUser: {
          select: { id: true, name: true, role: true }
        },
        toUser: {
          select: { id: true, name: true, role: true }
        }
      }
    });
  }

  async getDriverAverageRating(driverId: number) {
    const ratings = await this.prisma.rating.findMany({
      where: { toUserId: driverId },
      select: { score: true }
    });

    if (ratings.length === 0) {
      return { averageRating: 0, totalRatings: 0 };
    }

    const totalScore = ratings.reduce((sum, rating) => sum + rating.score, 0);
    const averageRating = totalScore / ratings.length;

    return {
      averageRating: Math.round(averageRating * 10) / 10, // Arredondar para 1 casa decimal
      totalRatings: ratings.length
    };
  }

  async getClientAverageRating(clientId: number) {
    const ratings = await this.prisma.rating.findMany({
      where: { toUserId: clientId },
      select: { score: true }
    });

    if (ratings.length === 0) {
      return { averageRating: 0, totalRatings: 0 };
    }

    const totalScore = ratings.reduce((sum, rating) => sum + rating.score, 0);
    const averageRating = totalScore / ratings.length;

    return {
      averageRating: Math.round(averageRating * 10) / 10,
      totalRatings: ratings.length
    };
  }

  async getTopRatedDrivers(limit: number = 10) {
    const drivers = await this.prisma.user.findMany({
      where: { role: 'MOTORISTA' },
      include: {
        ratingsReceived: {
          select: { score: true }
        },
        driverProfile: true
      }
    });

    const driversWithRatings = drivers.map(driver => {
      const ratings = driver.ratingsReceived;
      if (ratings.length === 0) {
        return {
          ...driver,
          averageRating: 0,
          totalRatings: 0
        };
      }

      const totalScore = ratings.reduce((sum, rating) => sum + rating.score, 0);
      const averageRating = totalScore / ratings.length;

      return {
        ...driver,
        averageRating: Math.round(averageRating * 10) / 10,
        totalRatings: ratings.length
      };
    });

    return driversWithRatings
      .filter(driver => driver.totalRatings > 0)
      .sort((a, b) => b.averageRating - a.averageRating)
      .slice(0, limit);
  }

  // Métodos para o controller
  async getUserRatings(userId: string) {
    return this.getRatingsByUser(parseInt(userId));
  }

  async getRideRatings(rideId: string, requestUserId: number) {
    const rideIdInt = parseInt(rideId);
    
    // Verificar se o usuário tem permissão para ver as avaliações desta corrida
    const ride = await this.prisma.ride.findUnique({
      where: { id: rideIdInt },
      select: { clientId: true, driverId: true }
    });

    if (!ride || (ride.clientId !== requestUserId && ride.driverId !== requestUserId)) {
      throw new BadRequestException('Você não tem permissão para ver as avaliações desta corrida');
    }

    return this.getRatingsByRide(rideIdInt);
  }

  async getMyGivenRatings(userId: number) {
    return this.prisma.rating.findMany({
      where: { fromUserId: userId },
      include: {
        toUser: {
          select: { id: true, name: true, role: true }
        },
        ride: {
          select: { id: true, status: true, createdAt: true }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
  }

  async getUserStats(userId: string | number) {
    const userIdInt = typeof userId === 'string' ? parseInt(userId) : userId;
    
    const user = await this.prisma.user.findUnique({
      where: { id: userIdInt },
      select: { id: true, name: true, role: true }
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    const receivedRatings = await this.prisma.rating.findMany({
      where: { toUserId: userIdInt },
      select: { score: true }
    });

    const givenRatings = await this.prisma.rating.findMany({
      where: { fromUserId: userIdInt },
      select: { score: true }
    });

    const receivedStats = receivedRatings.length > 0 ? {
      averageRating: Math.round((receivedRatings.reduce((sum, r) => sum + r.score, 0) / receivedRatings.length) * 10) / 10,
      totalRatings: receivedRatings.length,
      distribution: {
        5: receivedRatings.filter(r => r.score === 5).length,
        4: receivedRatings.filter(r => r.score === 4).length,
        3: receivedRatings.filter(r => r.score === 3).length,
        2: receivedRatings.filter(r => r.score === 2).length,
        1: receivedRatings.filter(r => r.score === 1).length,
      }
    } : { averageRating: 0, totalRatings: 0, distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } };

    return {
      user,
      received: receivedStats,
      given: {
        totalRatings: givenRatings.length,
        averageGiven: givenRatings.length > 0 ? 
          Math.round((givenRatings.reduce((sum, r) => sum + r.score, 0) / givenRatings.length) * 10) / 10 : 0
      }
    };
  }

  async canRate(rideId: string, fromUserId: number, toUserId: string) {
    const rideIdInt = parseInt(rideId);
    const toUserIdInt = parseInt(toUserId);

    // Verificar se a corrida existe
    const ride = await this.prisma.ride.findUnique({
      where: { id: rideIdInt },
      select: { 
        id: true, 
        status: true, 
        clientId: true, 
        driverId: true 
      }
    });

    if (!ride) {
      return { canRate: false, reason: 'Corrida não encontrada' };
    }

    // Verificar se a corrida está completa
    if (ride.status !== 'COMPLETED') {
      return { canRate: false, reason: 'Corrida não foi completada' };
    }

    // Verificar se o usuário tem permissão para avaliar
    if (fromUserId !== ride.clientId && fromUserId !== ride.driverId) {
      return { canRate: false, reason: 'Você não participou desta corrida' };
    }

    // Verificar se o toUserId é válido (cliente ou motorista da corrida)
    if (toUserIdInt !== ride.clientId && toUserIdInt !== ride.driverId) {
      return { canRate: false, reason: 'Usuário não participou desta corrida' };
    }

    // Verificar se não está tentando avaliar a si mesmo
    if (fromUserId === toUserIdInt) {
      return { canRate: false, reason: 'Você não pode avaliar a si mesmo' };
    }

    // Verificar se já avaliou
    const existingRating = await this.prisma.rating.findUnique({
      where: {
        rideId_fromUserId_toUserId: {
          rideId: rideIdInt,
          fromUserId,
          toUserId: toUserIdInt
        }
      }
    });

    if (existingRating) {
      return { canRate: false, reason: 'Você já avaliou este usuário para esta corrida' };
    }

    return { canRate: true, reason: null };
  }
}
