import { Controller, Get, Post, Put, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateClientDto, UpdateClientDto, UpdateClientStatusDto, UpdateRideStatusDto, CancelRideDto } from './dto/admin.dto';

@Controller('admin')
@UseGuards(JwtAuthGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // Dashboard principal com estatísticas
  @Get('dashboard')
  async getDashboard() {
    return this.adminService.getDashboardStats();
  }

  // Listar todas as corridas
  @Get('rides')
  async getAllRides(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
    @Query('clientId') clientId?: string,
    @Query('driverId') driverId?: string
  ) {
    return this.adminService.getAllRides(
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 20,
      status,
      clientId,
      driverId
    );
  }

  // Listar todos os usuários
  @Get('users')
  async getAllUsers(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('role') role?: string
  ) {
    return this.adminService.getAllUsers(
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 20,
      role
    );
  }

  // Relatório financeiro
  @Get('financial')
  async getFinancialReport(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ) {
    return this.adminService.getFinancialReport(startDate, endDate);
  }

  // Performance dos motoristas
  @Get('drivers/performance')
  async getDriverPerformance(
    @Query('page') page?: string,
    @Query('limit') limit?: string
  ) {
    return this.adminService.getDriverPerformance(
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 20
    );
  }

  // Top usuários (mais ativos)
  @Get('users/top')
  async getTopUsers(@Query('limit') limit?: string) {
    return this.adminService.getTopUsers(
      limit ? parseInt(limit) : 10
    );
  }

  // Métricas em tempo real
  @Get('metrics/realtime')
  async getRealTimeMetrics() {
    return this.adminService.getRealTimeMetrics();
  }

  // ========== CRUD DE CLIENTES ==========

  // Listar clientes
  @Get('clients')
  async getAllClients(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('status') status?: string
  ) {
    return this.adminService.getAllClients(
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 20,
      search,
      status
    );
  }

  // Criar cliente
  @Post('clients')
  async createClient(@Body() clientData: CreateClientDto) {
    return this.adminService.createClient(clientData);
  }

  // Atualizar cliente
  @Put('clients/:id')
  async updateClient(@Param('id') id: string, @Body() clientData: UpdateClientDto) {
    return this.adminService.updateClient(parseInt(id), clientData);
  }

  // Alterar status do cliente (ativar/bloquear)
  @Patch('clients/:id/status')
  async toggleClientStatus(@Param('id') id: string, @Body() statusData: UpdateClientStatusDto) {
    return this.adminService.toggleClientStatus(parseInt(id), statusData.isActive);
  }

  // ========== GESTÃO DE STATUS DAS CORRIDAS ==========

  // Atualizar status da corrida
  @Put('rides/:id/status')
  async updateRideStatus(
    @Param('id') id: string, 
    @Body() statusData: UpdateRideStatusDto
  ) {
    return this.adminService.updateRideStatus(parseInt(id), statusData);
  }

  // Histórico de status da corrida
  @Get('rides/:id/status-history')
  async getRideStatusHistory(@Param('id') id: string) {
    return this.adminService.getRideStatusHistory(parseInt(id));
  }

  // Cancelar corrida (admin)
  @Post('rides/:id/cancel')
  async cancelRide(@Param('id') id: string, @Body() cancelData: CancelRideDto) {
    return this.adminService.cancelRide(parseInt(id), cancelData.reason);
  }
}
