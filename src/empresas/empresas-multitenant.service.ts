import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateEmpresaDto, UpdateEmpresaDto } from './dto/create-empresa.dto';
import { UserRole } from '../auth/roles.decorator';

interface RequestUser {
  userId: number;
  userRole: string;
  empresaId?: number;
}

@Injectable()
export class EmpresasServiceMultiTenant {
  constructor(private prisma: PrismaService) {}

  async findAll(user: RequestUser) {
    // Super Admin vê todas as empresas
    if (user.userRole === UserRole.SUPER_ADMIN) {
      return this.prisma.empresa.findMany({
        include: {
          frotas: {
            select: {
              id: true,
              tipoGuincho: true,
              veiculoTipo: true,
              placa: true,
              status: true
            }
          },
          usuarios: {
            select: { id: true, name: true, email: true, userRole: true }
          },
          _count: {
            select: {
              frotas: true,
              rides: true,
              usuarios: true
            }
          }
        }
      });
    }

    // Admin Empresa só vê a própria empresa
    if (user.userRole === UserRole.ADMIN_EMPRESA && user.empresaId) {
      return this.prisma.empresa.findMany({
        where: { id: user.empresaId },
        include: {
          frotas: {
            select: {
              id: true,
              tipoGuincho: true,
              veiculoTipo: true,
              placa: true,
              status: true
            }
          },
          usuarios: {
            select: { id: true, name: true, email: true, userRole: true }
          },
          _count: {
            select: {
              frotas: true,
              rides: true,
              usuarios: true
            }
          }
        }
      });
    }

    throw new BadRequestException('Usuário sem permissão para listar empresas');
  }

  async findOne(id: number, user: RequestUser) {
    // Super Admin pode ver qualquer empresa
    if (user.userRole === UserRole.SUPER_ADMIN) {
      const empresa = await this.prisma.empresa.findUnique({
        where: { id },
        include: {
          frotas: true,
          usuarios: {
            select: { id: true, name: true, email: true, userRole: true }
          },
          rides: {
            include: {
              client: { select: { name: true, email: true } }
            },
            orderBy: { createdAt: 'desc' },
            take: 10
          },
          _count: {
            select: {
              frotas: true,
              rides: true,
              usuarios: true
            }
          }
        }
      });

      if (!empresa) {
        throw new NotFoundException('Empresa não encontrada');
      }

      return empresa;
    }

    // Admin Empresa só pode ver a própria empresa
    if (user.userRole === UserRole.ADMIN_EMPRESA) {
      if (user.empresaId !== id) {
        throw new BadRequestException('Acesso negado: você só pode acessar sua própria empresa');
      }

      const empresa = await this.prisma.empresa.findUnique({
        where: { id },
        include: {
          frotas: true,
          usuarios: {
            select: { id: true, name: true, email: true, userRole: true }
          },
          rides: {
            include: {
              client: { select: { name: true, email: true } }
            },
            orderBy: { createdAt: 'desc' },
            take: 10
          },
          _count: {
            select: {
              frotas: true,
              rides: true,
              usuarios: true
            }
          }
        }
      });

      if (!empresa) {
        throw new NotFoundException('Empresa não encontrada');
      }

      return empresa;
    }

    throw new BadRequestException('Usuário sem permissão para acessar empresas');
  }

  async create(createEmpresaDto: CreateEmpresaDto, user: RequestUser) {
    // Apenas Super Admin pode criar empresas
    if (user.userRole !== UserRole.SUPER_ADMIN) {
      throw new BadRequestException('Apenas Super Admin pode criar empresas');
    }

    try {
      return await this.prisma.empresa.create({
        data: createEmpresaDto,
        include: {
          frotas: true,
          _count: {
            select: {
              frotas: true,
              rides: true,
              usuarios: true
            }
          }
        }
      });
    } catch (error) {
      if (error.code === 'P2002') {
        throw new BadRequestException('CNPJ já cadastrado');
      }
      throw error;
    }
  }

  async update(id: number, updateEmpresaDto: UpdateEmpresaDto, user: RequestUser) {
    // Super Admin pode atualizar qualquer empresa
    if (user.userRole === UserRole.SUPER_ADMIN) {
      try {
        return await this.prisma.empresa.update({
          where: { id },
          data: updateEmpresaDto,
          include: {
            frotas: true,
            _count: {
              select: {
                frotas: true,
                rides: true,
                usuarios: true
              }
            }
          }
        });
      } catch (error) {
        if (error.code === 'P2025') {
          throw new NotFoundException('Empresa não encontrada');
        }
        if (error.code === 'P2002') {
          throw new BadRequestException('CNPJ já cadastrado');
        }
        throw error;
      }
    }

    // Admin Empresa só pode atualizar a própria empresa
    if (user.userRole === UserRole.ADMIN_EMPRESA) {
      if (user.empresaId !== id) {
        throw new BadRequestException('Acesso negado: você só pode atualizar sua própria empresa');
      }

      try {
        return await this.prisma.empresa.update({
          where: { id },
          data: updateEmpresaDto,
          include: {
            frotas: true,
            _count: {
              select: {
                frotas: true,
                rides: true,
                usuarios: true
              }
            }
          }
        });
      } catch (error) {
        if (error.code === 'P2025') {
          throw new NotFoundException('Empresa não encontrada');
        }
        if (error.code === 'P2002') {
          throw new BadRequestException('CNPJ já cadastrado');
        }
        throw error;
      }
    }

    throw new BadRequestException('Usuário sem permissão para atualizar empresas');
  }

  async remove(id: number, user: RequestUser) {
    // Apenas Super Admin pode deletar empresas
    if (user.userRole !== UserRole.SUPER_ADMIN) {
      throw new BadRequestException('Apenas Super Admin pode deletar empresas');
    }

    try {
      return await this.prisma.empresa.delete({
        where: { id }
      });
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException('Empresa não encontrada');
      }
      throw error;
    }
  }

  async updateStatus(id: number, status: string, user: RequestUser) {
    // Super Admin pode alterar status de qualquer empresa
    if (user.userRole === UserRole.SUPER_ADMIN) {
      try {
        return await this.prisma.empresa.update({
          where: { id },
          data: { status }
        });
      } catch (error) {
        if (error.code === 'P2025') {
          throw new NotFoundException('Empresa não encontrada');
        }
        throw error;
      }
    }

    // Admin Empresa só pode alterar status da própria empresa (limitado)
    if (user.userRole === UserRole.ADMIN_EMPRESA) {
      if (user.empresaId !== id) {
        throw new BadRequestException('Acesso negado: você só pode alterar o status da sua própria empresa');
      }

      // Admin Empresa não pode suspender a própria empresa
      if (status === 'suspensa') {
        throw new BadRequestException('Você não pode suspender sua própria empresa');
      }

      try {
        return await this.prisma.empresa.update({
          where: { id },
          data: { status }
        });
      } catch (error) {
        if (error.code === 'P2025') {
          throw new NotFoundException('Empresa não encontrada');
        }
        throw error;
      }
    }

    throw new BadRequestException('Usuário sem permissão para alterar status de empresas');
  }

  async getStats(id: number, user: RequestUser) {
    // Verificar permissões
    if (user.userRole === UserRole.ADMIN_EMPRESA && user.empresaId !== id) {
      throw new BadRequestException('Acesso negado: você só pode ver estatísticas da sua própria empresa');
    }

    if (user.userRole === UserRole.USUARIO_COMUM) {
      throw new BadRequestException('Usuário sem permissão para ver estatísticas de empresas');
    }

    const [empresa, totalRides, completedRides, canceledRides, revenueResult] = await Promise.all([
      this.prisma.empresa.findUnique({
        where: { id },
        include: {
          _count: {
            select: {
              frotas: true,
              usuarios: true
            }
          }
        }
      }),
      this.prisma.ride.count({ where: { empresaId: id } }),
      this.prisma.ride.count({ 
        where: { 
          empresaId: id, 
          status: 'concluído' 
        } 
      }),
      this.prisma.ride.count({ 
        where: { 
          empresaId: id, 
          status: 'cancelado' 
        } 
      }),
      this.prisma.ride.aggregate({
        where: {
          empresaId: id,
          status: 'concluído',
          preco: { not: null }
        },
        _sum: { preco: true }
      })
    ]);

    if (!empresa) {
      throw new NotFoundException('Empresa não encontrada');
    }

    return {
      empresa: {
        id: empresa.id,
        nome: empresa.nome,
        status: empresa.status
      },
      counts: {
        frotas: empresa._count.frotas,
        usuarios: empresa._count.usuarios,
        totalRides,
        completedRides,
        canceledRides
      },
      revenue: {
        total: revenueResult._sum.preco || 0,
        averagePerRide: completedRides > 0 ? (revenueResult._sum.preco || 0) / completedRides : 0
      },
      performance: {
        completionRate: totalRides > 0 ? (completedRides / totalRides) * 100 : 0,
        cancellationRate: totalRides > 0 ? (canceledRides / totalRides) * 100 : 0
      }
    };
  }
}
