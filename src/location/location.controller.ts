import { Body, Controller, Get, Post, Put, Request, UseGuards, Query } from '@nestjs/common';
import { LocationService, LocationUpdateDto } from './location.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { IsNumber, IsOptional, IsBoolean } from 'class-validator';

export class UpdateLocationDto {
  @IsNumber()
  latitude: number;

  @IsNumber()
  longitude: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class ToggleOnlineDto {
  @IsBoolean()
  isOnline: boolean;
}

@Controller('location')
@UseGuards(JwtAuthGuard)
export class LocationController {
  constructor(private readonly locationService: LocationService) {}

  // Atualizar minha localização (motorista)
  @Post('update')
  async updateLocation(@Request() req, @Body() dto: UpdateLocationDto) {
    return this.locationService.updateDriverLocation(req.user.userId, dto);
  }

  // Obter minha localização
  @Get('my-location')
  async getMyLocation(@Request() req) {
    return this.locationService.getDriverLocation(req.user.userId);
  }

  // Alternar status online/offline
  @Put('toggle-online')
  async toggleOnline(@Request() req, @Body() dto: ToggleOnlineDto) {
    return this.locationService.toggleDriverOnlineStatus(req.user.userId, dto.isOnline);
  }

  // Alternar disponibilidade para corridas
  @Put('toggle-availability')
  async toggleAvailability(@Request() req) {
    return this.locationService.toggleDriverAvailability(req.user.userId);
  }

  // Buscar motoristas próximos (para admins ou sistema)
  @Get('nearby-drivers')
  async getNearbyDrivers(
    @Query('lat') lat: string,
    @Query('lng') lng: string,
    @Query('radius') radius?: string
  ) {
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);
    const radiusKm = radius ? parseFloat(radius) : 50;

    return this.locationService.getNearbyDrivers(latitude, longitude, radiusKm);
  }

  // Estatísticas de localização
  @Get('stats')
  async getLocationStats() {
    return this.locationService.getLocationStats();
  }
}
