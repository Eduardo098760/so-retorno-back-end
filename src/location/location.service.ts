import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

export interface LocationUpdateDto {
  latitude: number;
  longitude: number;
  isActive?: boolean;
}

@Injectable()
export class LocationService {
  constructor(private prisma: PrismaService) {}

  /**
   * Atualiza a localização de um motorista
   */
  async updateDriverLocation(driverId: string, locationData: LocationUpdateDto) {
    // Verificar se o usuário é motorista
    const user = await this.prisma.user.findUnique({
      where: { id: parseInt(driverId) }
    });

    if (!user || user.role !== 'DRIVER') {
      throw new NotFoundException('Motorista não encontrado');
    }

    // Atualizar ou criar localização
    return this.prisma.driverLocation.upsert({
      where: { userId: parseInt(driverId) },
      update: {
        latitude: locationData.latitude,
        longitude: locationData.longitude,
        isActive: locationData.isActive ?? true,
        updatedAt: new Date()
      },
      create: {
        userId: parseInt(driverId),
        latitude: locationData.latitude,
        longitude: locationData.longitude,
        isActive: locationData.isActive ?? true
      }
    });
  }

  /**
   * Obter localização de um motorista
   */
  async getDriverLocation(driverId: string) {
    const location = await this.prisma.driverLocation.findUnique({
      where: { userId: parseInt(driverId) },
      include: {
        user: {
          select: { id: true, name: true, isOnline: true }
        }
      }
    });

    if (!location) {
      throw new NotFoundException('Localização não encontrada');
    }

    return location;
  }

  /**
   * Marcar motorista como online/offline
   */
  async toggleDriverOnlineStatus(driverId: string, isOnline: boolean) {
    const user = await this.prisma.user.findUnique({
      where: { id: parseInt(driverId) }
    });

    if (!user || user.role !== 'DRIVER') {
      throw new NotFoundException('Motorista não encontrado');
    }

    // Atualizar status online do usuário
    await this.prisma.user.update({
      where: { id: parseInt(driverId) },
      data: { isOnline }
    });

    // Se estiver ficando offline, desativar também a localização
    if (!isOnline) {
      await this.prisma.driverLocation.updateMany({
        where: { userId: parseInt(driverId) },
        data: { isActive: false }
      });
    }

    return { driverId, isOnline };
  }

  /**
   * Ativar/desativar disponibilidade para receber corridas
   */
  async toggleDriverAvailability(driverId: string) {
    const location = await this.prisma.driverLocation.findUnique({
      where: { userId: parseInt(driverId) }
    });

    if (!location) {
      throw new NotFoundException('Localização não encontrada. Atualize sua localização primeiro.');
    }

    return this.prisma.driverLocation.update({
      where: { userId: parseInt(driverId) },
      data: {
        isActive: !location.isActive
      }
    });
  }

  /**
   * Obter todos os motoristas online em um raio específico
   */
  async getNearbyDrivers(latitude: number, longitude: number, radiusKm: number = 50) {
    const drivers = await this.prisma.user.findMany({
      where: {
        role: 'DRIVER',
        isOnline: true,
        driverLocation: {
          isActive: true
        }
      },
      include: {
        driverLocation: true,
        driverProfile: {
          include: {
            towTypes: true
          }
        }
      }
    });

    // Filtrar por distância (implementação simples - em produção usar PostGIS ou similar)
    return drivers.filter(driver => {
      if (!driver.driverLocation) return false;
      
      const distance = this.calculateDistance(
        latitude,
        longitude,
        driver.driverLocation.latitude,
        driver.driverLocation.longitude
      );
      
      return distance <= radiusKm;
    }).map(driver => ({
      ...driver,
      distance: this.calculateDistance(
        latitude,
        longitude,
        driver.driverLocation!.latitude,
        driver.driverLocation!.longitude
      )
    }));
  }

  /**
   * Limpar localizações antigas (motoristas offline há mais de X tempo)
   */
  async cleanupOldLocations(hoursOld: number = 24) {
    const cutoffDate = new Date();
    cutoffDate.setHours(cutoffDate.getHours() - hoursOld);

    return this.prisma.driverLocation.updateMany({
      where: {
        updatedAt: {
          lt: cutoffDate
        },
        user: {
          isOnline: false
        }
      },
      data: {
        isActive: false
      }
    });
  }

  /**
   * Estatísticas de localização
   */
  async getLocationStats() {
    const total = await this.prisma.driverLocation.count();
    const active = await this.prisma.driverLocation.count({
      where: { isActive: true }
    });
    const online = await this.prisma.user.count({
      where: {
        role: 'DRIVER',
        isOnline: true
      }
    });

    return {
      totalDriversWithLocation: total,
      activeLocations: active,
      driversOnline: online
    };
  }

  private calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371; // Raio da Terra em km
    const dLat = this.deg2rad(lat2 - lat1);
    const dLng = this.deg2rad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }
}
