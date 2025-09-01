import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateDriverProfileDto, UpdateDriverProfileDto } from './dto/driver-profile.dto';

@Injectable()
export class DriversService {
  constructor(private prisma: PrismaService) {}

  async createDriverProfile(userId: string, dto: CreateDriverProfileDto) {
    const userIdInt = parseInt(userId);
    
    // Verificar se já existe um perfil para este usuário
    const existingProfile = await this.prisma.driverProfile.findUnique({
      where: { userId: userIdInt }
    });

    if (existingProfile) {
      throw new ConflictException('Perfil de motorista já existe para este usuário');
    }

    // Verificar se o usuário tem role DRIVER
    const user = await this.prisma.user.findUnique({
      where: { id: userIdInt }
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    if (user.role !== 'DRIVER') {
      throw new ConflictException('Usuário deve ter role DRIVER para criar perfil de motorista');
    }

    // Criar o perfil
    const profile = await this.prisma.driverProfile.create({
      data: {
        userId: userIdInt,
        vehicle: dto.vehicle,
        license: dto.license,
        isActive: dto.isActive ?? true,
      },
      include: {
        towTypes: true,
        user: {
          select: { id: true, name: true, email: true, phone: true }
        }
      }
    });

    // Adicionar os tipos de guincho
    if (dto.towTypes && dto.towTypes.length > 0) {
      await this.prisma.driverTowType.createMany({
        data: dto.towTypes.map(towType => ({
          driverProfileId: profile.id,
          towType
        }))
      });
    }

    // Retornar o perfil completo
    return this.getDriverProfile(userId);
  }

  async getDriverProfile(userId: string) {
    const userIdInt = parseInt(userId);
    const profile = await this.prisma.driverProfile.findUnique({
      where: { userId: userIdInt },
      include: {
        towTypes: true,
        user: {
          select: { id: true, name: true, email: true, phone: true, role: true }
        }
      }
    });

    if (!profile) {
      throw new NotFoundException('Perfil de motorista não encontrado');
    }

    return profile;
  }

  async updateDriverProfile(userId: string, dto: UpdateDriverProfileDto) {
    const userIdInt = parseInt(userId);
    const existingProfile = await this.prisma.driverProfile.findUnique({
      where: { userId: userIdInt }
    });

    if (!existingProfile) {
      throw new NotFoundException('Perfil de motorista não encontrado');
    }

    // Atualizar dados básicos
    await this.prisma.driverProfile.update({
      where: { userId: userIdInt },
      data: {
        vehicle: dto.vehicle,
        license: dto.license,
        isActive: dto.isActive,
      }
    });

    // Atualizar tipos de guincho se fornecidos
    if (dto.towTypes) {
      // Remover tipos existentes
      await this.prisma.driverTowType.deleteMany({
        where: { driverProfileId: existingProfile.id }
      });

      // Adicionar novos tipos
      if (dto.towTypes.length > 0) {
        await this.prisma.driverTowType.createMany({
          data: dto.towTypes.map(towType => ({
            driverProfileId: existingProfile.id,
            towType
          }))
        });
      }
    }

    return this.getDriverProfile(userId);
  }

  async getActiveDriversByTowType(towType: string) {
    return this.prisma.user.findMany({
      where: {
        role: 'DRIVER',
        driverProfile: {
          isActive: true,
          towTypes: {
            some: {
              towType: towType
            }
          }
        }
      },
      include: {
        driverProfile: {
          include: {
            towTypes: true
          }
        }
      }
    });
  }

  async getAllDrivers() {
    return this.prisma.user.findMany({
      where: {
        role: 'DRIVER'
      },
      include: {
        driverProfile: {
          include: {
            towTypes: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async toggleDriverStatus(userId: string) {
    const userIdInt = parseInt(userId);
    const profile = await this.prisma.driverProfile.findUnique({
      where: { userId: userIdInt }
    });

    if (!profile) {
      throw new NotFoundException('Perfil de motorista não encontrado');
    }

    return this.prisma.driverProfile.update({
      where: { userId: userIdInt },
      data: {
        isActive: !profile.isActive
      },
      include: {
        towTypes: true,
        user: {
          select: { id: true, name: true, email: true, phone: true }
        }
      }
    });
  }
}
