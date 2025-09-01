import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermissionsGuard, RequirePermissions } from '../auth/permissions.guard';
import { Permission } from '../auth/permissions';
import { GetUser } from '../auth/get-user.decorator';

// Interface do usuário para exemplo
interface CurrentUser {
  id: number;
  email: string;
  userRole: string;
  empresaId?: number;
}

@Controller('example')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ExampleController {

  @Get('users')
  @RequirePermissions(Permission.READ_USER)
  async getUsers(@GetUser() user: CurrentUser) {
    return {
      message: 'Lista de usuários',
      userRole: user.userRole,
      permission: 'READ_USER verificada com sucesso'
    };
  }

  @Post('users')
  @RequirePermissions(Permission.CREATE_USER)
  async createUser(@Body() userData: any, @GetUser() user: CurrentUser) {
    return {
      message: 'Usuário criado',
      userRole: user.userRole,
      permission: 'CREATE_USER verificada com sucesso'
    };
  }

  @Put('users/:id')
  @RequirePermissions(Permission.UPDATE_USER)
  async updateUser(@Param('id') id: string, @Body() userData: any, @GetUser() user: CurrentUser) {
    return {
      message: `Usuário ${id} atualizado`,
      userRole: user.userRole,
      permission: 'UPDATE_USER verificada com sucesso'
    };
  }

  @Delete('users/:id')
  @RequirePermissions(Permission.DELETE_USER)
  async deleteUser(@Param('id') id: string, @GetUser() user: CurrentUser) {
    return {
      message: `Usuário ${id} deletado`,
      userRole: user.userRole,
      permission: 'DELETE_USER verificada com sucesso'
    };
  }

  @Get('empresas')
  @RequirePermissions(Permission.READ_EMPRESA)
  async getEmpresas(@GetUser() user: CurrentUser) {
    return {
      message: 'Lista de empresas',
      userRole: user.userRole,
      permission: 'READ_EMPRESA verificada com sucesso'
    };
  }

  @Post('empresas')
  @RequirePermissions(Permission.CREATE_EMPRESA)
  async createEmpresa(@Body() empresaData: any, @GetUser() user: CurrentUser) {
    return {
      message: 'Empresa criada',
      userRole: user.userRole,
      permission: 'CREATE_EMPRESA verificada com sucesso'
    };
  }

  @Get('motoristas')
  @RequirePermissions(Permission.READ_MOTORISTA)
  async getMotoristas(@GetUser() user: CurrentUser) {
    return {
      message: 'Lista de motoristas',
      userRole: user.userRole,
      permission: 'READ_MOTORISTA verificada com sucesso'
    };
  }

  @Post('motoristas')
  @RequirePermissions(Permission.CREATE_MOTORISTA)
  async createMotorista(@Body() motoristaData: any, @GetUser() user: CurrentUser) {
    return {
      message: 'Motorista criado',
      userRole: user.userRole,
      permission: 'CREATE_MOTORISTA verificada com sucesso'
    };
  }

  @Get('rides')
  @RequirePermissions(Permission.READ_RIDE)
  async getRides(@GetUser() user: CurrentUser) {
    return {
      message: 'Lista de corridas',
      userRole: user.userRole,
      permission: 'READ_RIDE verificada com sucesso'
    };
  }

  @Post('rides')
  @RequirePermissions(Permission.CREATE_RIDE)
  async createRide(@Body() rideData: any, @GetUser() user: CurrentUser) {
    return {
      message: 'Corrida criada',
      userRole: user.userRole,
      permission: 'CREATE_RIDE verificada com sucesso'
    };
  }

  @Get('payments')
  @RequirePermissions(Permission.READ_PAYMENT)
  async getPayments(@GetUser() user: CurrentUser) {
    return {
      message: 'Lista de pagamentos',
      userRole: user.userRole,
      permission: 'READ_PAYMENT verificada com sucesso'
    };
  }

  @Get('reports')
  @RequirePermissions(Permission.VIEW_REPORTS)
  async getReports(@GetUser() user: CurrentUser) {
    return {
      message: 'Relatórios',
      userRole: user.userRole,
      permission: 'VIEW_REPORTS verificada com sucesso'
    };
  }

  @Get('system-config')
  @RequirePermissions(Permission.MANAGE_SETTINGS)
  async getSystemConfig(@GetUser() user: CurrentUser) {
    return {
      message: 'Configurações do sistema',
      userRole: user.userRole,
      permission: 'MANAGE_SETTINGS verificada com sucesso'
    };
  }

  @Put('system-config')
  @RequirePermissions(Permission.MANAGE_SETTINGS)
  async updateSystemConfig(@Body() configData: any, @GetUser() user: CurrentUser) {
    return {
      message: 'Configurações atualizadas',
      userRole: user.userRole,
      permission: 'MANAGE_SETTINGS verificada com sucesso'
    };
  }

  // Endpoint que requer múltiplas permissões
  @Get('admin-dashboard')
  @RequirePermissions(
    Permission.VIEW_REPORTS, 
    Permission.VIEW_ANALYTICS, 
    Permission.READ_EMPRESA
  )
  async getAdminDashboard(@GetUser() user: CurrentUser) {
    return {
      message: 'Dashboard administrativo',
      userRole: user.userRole,
      permissions: 'VIEW_REPORTS, VIEW_ANALYTICS, READ_EMPRESA verificadas com sucesso'
    };
  }
}
