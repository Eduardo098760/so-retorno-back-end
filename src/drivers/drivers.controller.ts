import { Body, Controller, Get, Post, Put, Request, UseGuards, Param, Query } from '@nestjs/common';
import { DriversService } from './drivers.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateDriverProfileDto, UpdateDriverProfileDto } from './dto/driver-profile.dto';

@Controller('drivers')
@UseGuards(JwtAuthGuard)
export class DriversController {
  constructor(private readonly driversService: DriversService) {}

  // Criar perfil de motorista
  @Post('profile')
  async createProfile(@Request() req, @Body() dto: CreateDriverProfileDto) {
    return this.driversService.createDriverProfile(req.user.userId, dto);
  }

  // Obter meu perfil de motorista
  @Get('profile')
  async getMyProfile(@Request() req) {
    return this.driversService.getDriverProfile(req.user.userId);
  }

  // Atualizar meu perfil de motorista
  @Put('profile')
  async updateProfile(@Request() req, @Body() dto: UpdateDriverProfileDto) {
    return this.driversService.updateDriverProfile(req.user.userId, dto);
  }

  // Alternar status ativo/inativo
  @Put('toggle-status')
  async toggleStatus(@Request() req) {
    return this.driversService.toggleDriverStatus(req.user.userId);
  }

  // Buscar motoristas por tipo de guincho (para admin/sistema)
  @Get('by-tow-type')
  async getDriversByTowType(@Query('towType') towType: string) {
    return this.driversService.getActiveDriversByTowType(towType);
  }

  // Listar todos os motoristas (para admin)
  @Get()
  async getAllDrivers() {
    return this.driversService.getAllDrivers();
  }

  // Obter perfil de um motorista específico
  @Get(':userId/profile')
  async getDriverProfile(@Param('userId') userId: string) {
    return this.driversService.getDriverProfile(userId);
  }
}
