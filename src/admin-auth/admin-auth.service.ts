import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma.service';
import { AdminLoginDto, CreateAdminDto } from './dto/admin-auth.dto';

@Injectable()
export class AdminAuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async login(adminLoginDto: AdminLoginDto) {
    const { email, password } = adminLoginDto;

    // Buscar admin pelo email
    const admin = await this.prisma.admin.findUnique({
      where: { email },
    });

    if (!admin) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    // Verificar se admin está ativo
    if (!admin.isActive) {
      throw new UnauthorizedException('Conta de administrador desativada');
    }

    // Verificar senha
    const isPasswordValid = await bcrypt.compare(password, admin.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    // Gerar JWT token
    const payload = {
      sub: admin.id,
      email: admin.email,
      role: 'ADMIN',
      name: admin.name,
    };

    const token = await this.jwtService.signAsync(payload);

    return {
      token,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
      message: 'Login realizado com sucesso',
    };
  }

  async createAdmin(createAdminDto: CreateAdminDto) {
    const { email, password, name } = createAdminDto;

    // Verificar se admin já existe
    const existingAdmin = await this.prisma.admin.findUnique({
      where: { email },
    });

    if (existingAdmin) {
      throw new ConflictException('Admin com este email já existe');
    }

    // Hash da senha
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Criar admin
    const admin = await this.prisma.admin.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: 'ADMIN',
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    return {
      admin,
      message: 'Administrador criado com sucesso',
    };
  }

  async validateAdmin(payload: any) {
    const admin = await this.prisma.admin.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    if (!admin || !admin.isActive) {
      throw new UnauthorizedException('Admin não encontrado ou inativo');
    }

    return admin;
  }

  async getProfile(adminId: number) {
    const admin = await this.prisma.admin.findUnique({
      where: { id: adminId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    if (!admin) {
      throw new UnauthorizedException('Admin não encontrado');
    }

    return admin;
  }

  async listAdmins() {
    return this.prisma.admin.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async toggleAdminStatus(adminId: number) {
    const admin = await this.prisma.admin.findUnique({
      where: { id: adminId },
    });

    if (!admin) {
      throw new UnauthorizedException('Admin não encontrado');
    }

    const updatedAdmin = await this.prisma.admin.update({
      where: { id: adminId },
      data: {
        isActive: !admin.isActive,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    return {
      admin: updatedAdmin,
      message: `Admin ${updatedAdmin.isActive ? 'ativado' : 'desativado'} com sucesso`,
    };
  }
}
