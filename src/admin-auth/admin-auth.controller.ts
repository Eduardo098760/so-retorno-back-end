import { Controller, Post, Body, Get, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { AdminAuthService } from './admin-auth.service';
import { AdminLoginDto, CreateAdminDto } from './dto/admin-auth.dto';
import { AdminAuthGuard } from './admin-auth.guard';

@Controller('admin')
export class AdminAuthController {
  constructor(private readonly adminAuthService: AdminAuthService) {}

  /**
   * 🔐 Login de administrador
   * POST /admin/login
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() adminLoginDto: AdminLoginDto) {
    return this.adminAuthService.login(adminLoginDto);
  }

  /**
   * 👤 Criar novo administrador (apenas para setup inicial)
   * POST /admin/create
   */
  @Post('create')
  async createAdmin(@Body() createAdminDto: CreateAdminDto) {
    return this.adminAuthService.createAdmin(createAdminDto);
  }

  /**
   * 📋 Perfil do administrador logado
   * GET /admin/profile
   */
  @Get('profile')
  @UseGuards(AdminAuthGuard)
  async getProfile(@Request() req) {
    return this.adminAuthService.getProfile(req.user.id);
  }

  /**
   * 👥 Listar todos os administradores
   * GET /admin/admins
   */
  @Get('admins')
  @UseGuards(AdminAuthGuard)
  async listAdmins() {
    return this.adminAuthService.listAdmins();
  }

  /**
   * 🔄 Ativar/Desativar administrador
   * POST /admin/toggle-status/:id
   */
  @Post('toggle-status/:id')
  @UseGuards(AdminAuthGuard)
  async toggleAdminStatus(@Request() req) {
    const adminId = parseInt(req.params.id);
    return this.adminAuthService.toggleAdminStatus(adminId);
  }
}
