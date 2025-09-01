import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma.service';
import * as bcrypt from 'bcryptjs';
import { CreateUserWithRoleDto, UpdateUserRoleDto } from './dto/user-roles.dto';
import { UserRole } from './roles.decorator';

@Injectable()
export class AuthMultiTenantService {
  constructor(
    private jwtService: JwtService,
    private prisma: PrismaService,
  ) {}

  async register(email: string, password: string, role: string) {
    const hashed = await bcrypt.hash(password, 10);
    return this.prisma.user.create({
      data: { 
        email, 
        password: hashed, 
        role, 
        name: email.split('@')[0],
        userRole: 'USUARIO_COMUM' // Padrão
      },
    });
  }

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ 
      where: { email },
      include: {
        empresa: {
          select: { id: true, nome: true, status: true }
        }
      }
    });
    
    if (!user) throw new UnauthorizedException('Usuário não encontrado');

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) throw new UnauthorizedException('Senha inválida');

    // Verificar se a empresa está ativa (se for usuário de empresa)
    if (user.empresaId && user.empresa?.status !== 'ativa') {
      throw new UnauthorizedException('Empresa inativa ou suspensa');
    }

    const payload = { 
      sub: user.id, 
      email: user.email,
      role: user.role,
      userRole: user.userRole,
      empresaId: user.empresaId
    };

    const token = this.jwtService.sign(payload);
    
    const { password: _, ...userWithoutPassword } = user;
    
    return { 
      token, 
      user: userWithoutPassword
    };
  }

  // Criar usuário com role específica (apenas Super Admin)
  async createUserWithRole(createUserDto: CreateUserWithRoleDto, requestUser: any) {
    if (requestUser.userRole !== UserRole.SUPER_ADMIN) {
      throw new BadRequestException('Apenas Super Admin pode criar usuários com roles específicas');
    }

    // Validar se empresaId é necessário
    if (createUserDto.userRole === UserRole.ADMIN_EMPRESA && !createUserDto.empresaId) {
      throw new BadRequestException('Admin de empresa deve ter empresaId especificado');
    }

    if (createUserDto.userRole === UserRole.SUPER_ADMIN && createUserDto.empresaId) {
      throw new BadRequestException('Super Admin não pode estar associado a uma empresa');
    }

    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
    
    try {
      const user = await this.prisma.user.create({
        data: {
          ...createUserDto,
          password: hashedPassword,
        },
        include: {
          empresa: {
            select: { id: true, nome: true, status: true }
          }
        }
      });

      const { password, ...result } = user;
      return result;
    } catch (error) {
      if (error.code === 'P2002') {
        throw new BadRequestException('Email já cadastrado');
      }
      if (error.code === 'P2003') {
        throw new BadRequestException('Empresa não encontrada');
      }
      throw error;
    }
  }

  // Atualizar role do usuário (apenas Super Admin)
  async updateUserRole(userId: number, updateDto: UpdateUserRoleDto, requestUser: any) {
    if (requestUser.userRole !== UserRole.SUPER_ADMIN) {
      throw new BadRequestException('Apenas Super Admin pode alterar roles de usuários');
    }

    // Validações
    if (updateDto.userRole === UserRole.ADMIN_EMPRESA && !updateDto.empresaId) {
      throw new BadRequestException('Admin de empresa deve ter empresaId especificado');
    }

    if (updateDto.userRole === UserRole.SUPER_ADMIN && updateDto.empresaId) {
      throw new BadRequestException('Super Admin não pode estar associado a uma empresa');
    }

    try {
      const user = await this.prisma.user.update({
        where: { id: userId },
        data: updateDto,
        include: {
          empresa: {
            select: { id: true, nome: true, status: true }
          }
        }
      });

      const { password, ...result } = user;
      return result;
    } catch (error) {
      if (error.code === 'P2025') {
        throw new BadRequestException('Usuário não encontrado');
      }
      if (error.code === 'P2003') {
        throw new BadRequestException('Empresa não encontrada');
      }
      throw error;
    }
  }

  // Listar usuários com filtro por empresa (Multi-tenant)
  async findAllUsers(requestUser: any, empresaId?: number) {
    let whereCondition = {};

    if (requestUser.userRole === UserRole.SUPER_ADMIN) {
      // Super Admin pode ver todos os usuários
      if (empresaId) {
        whereCondition = { empresaId };
      }
    } else if (requestUser.userRole === UserRole.ADMIN_EMPRESA) {
      // Admin Empresa só vê usuários da própria empresa
      whereCondition = { empresaId: requestUser.empresaId };
    } else {
      throw new BadRequestException('Usuário sem permissão para listar usuários');
    }

    return this.prisma.user.findMany({
      where: whereCondition,
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        userRole: true,
        empresaId: true,
        isOnline: true,
        createdAt: true,
        empresa: {
          select: { id: true, nome: true, status: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  // Buscar usuário por ID com verificação de permissão
  async findUserById(userId: number, requestUser: any) {
    if (requestUser.userRole === UserRole.SUPER_ADMIN) {
      // Super Admin pode ver qualquer usuário
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          name: true,
          phone: true,
          role: true,
          userRole: true,
          empresaId: true,
          isOnline: true,
          createdAt: true,
          empresa: {
            select: { id: true, nome: true, status: true }
          }
        }
      });

      if (!user) {
        throw new BadRequestException('Usuário não encontrado');
      }

      return user;
    }

    if (requestUser.userRole === UserRole.ADMIN_EMPRESA) {
      // Admin Empresa só pode ver usuários da própria empresa
      const user = await this.prisma.user.findFirst({
        where: { 
          id: userId,
          empresaId: requestUser.empresaId 
        },
        select: {
          id: true,
          email: true,
          name: true,
          phone: true,
          role: true,
          userRole: true,
          empresaId: true,
          isOnline: true,
          createdAt: true,
          empresa: {
            select: { id: true, nome: true, status: true }
          }
        }
      });

      if (!user) {
        throw new BadRequestException('Usuário não encontrado ou sem permissão');
      }

      return user;
    }

    throw new BadRequestException('Usuário sem permissão para acessar dados de usuários');
  }

  // Remover usuário (apenas Super Admin, exceto si mesmo)
  async removeUser(userId: number, requestUser: any) {
    if (requestUser.userRole !== UserRole.SUPER_ADMIN) {
      throw new BadRequestException('Apenas Super Admin pode remover usuários');
    }

    if (requestUser.userId === userId) {
      throw new BadRequestException('Você não pode remover a si mesmo');
    }

    try {
      await this.prisma.user.delete({
        where: { id: userId }
      });

      return { message: 'Usuário removido com sucesso' };
    } catch (error) {
      if (error.code === 'P2025') {
        throw new BadRequestException('Usuário não encontrado');
      }
      throw error;
    }
  }
}
