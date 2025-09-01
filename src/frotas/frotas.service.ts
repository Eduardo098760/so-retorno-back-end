import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateFrotaDto, UpdateFrotaDto } from './dto/create-frota.dto';

@Injectable()
export class FrotasService {
  constructor(private prisma: PrismaService) {}

  // Listar todas as frotas
  async findAll(empresaId?: number) {
    const where = empresaId ? { empresaId } : {};
    
    return this.prisma.frota.findMany({
      where,
      include: {
        empresa: {
          select: {
            id: true,
            nome: true,
            status: true
          }
        },
        _count: {
          select: {
            rides: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  // Buscar frota por ID
  async findOne(id: number) {
    const frota = await this.prisma.frota.findUnique({
      where: { id },
      include: {
        empresa: true,
        rides: {
          include: {
            client: {
              select: { id: true, name: true, email: true }
            }
          },
          orderBy: { createdAt: 'desc' },
          take: 10
        },
        _count: {
          select: {
            rides: true
          }
        }
      }
    });

    if (!frota) {
      throw new NotFoundException('Frota não encontrada');
    }

    return frota;
  }

  // Criar nova frota
  async create(createFrotaDto: CreateFrotaDto) {
    // Verificar se a empresa existe
    const empresa = await this.prisma.empresa.findUnique({
      where: { id: createFrotaDto.empresaId }
    });

    if (!empresa) {
      throw new NotFoundException('Empresa não encontrada');
    }

    if (empresa.status !== 'ativa') {
      throw new BadRequestException('Não é possível cadastrar frota para empresa inativa');
    }

    try {
      return await this.prisma.frota.create({
        data: createFrotaDto,
        include: {
          empresa: {
            select: {
              id: true,
              nome: true,
              status: true
            }
          }
        }
      });
    } catch (error) {
      if (error.code === 'P2002') {
        throw new BadRequestException('Placa já está em uso');
      }
      throw error;
    }
  }

  // Atualizar frota
  async update(id: number, updateFrotaDto: UpdateFrotaDto) {
    const frota = await this.prisma.frota.findUnique({
      where: { id }
    });

    if (!frota) {
      throw new NotFoundException('Frota não encontrada');
    }

    // Se está mudando a empresa, verificar se ela existe e está ativa
    if (updateFrotaDto.empresaId && updateFrotaDto.empresaId !== frota.empresaId) {
      const empresa = await this.prisma.empresa.findUnique({
        where: { id: updateFrotaDto.empresaId }
      });

      if (!empresa) {
        throw new NotFoundException('Empresa não encontrada');
      }

      if (empresa.status !== 'ativa') {
        throw new BadRequestException('Não é possível transferir frota para empresa inativa');
      }
    }

    try {
      return await this.prisma.frota.update({
        where: { id },
        data: updateFrotaDto,
        include: {
          empresa: {
            select: {
              id: true,
              nome: true,
              status: true
            }
          }
        }
      });
    } catch (error) {
      if (error.code === 'P2002') {
        throw new BadRequestException('Placa já está em uso');
      }
      throw error;
    }
  }

  // Deletar frota
  async remove(id: number) {
    const frota = await this.prisma.frota.findUnique({
      where: { id },
      include: {
        rides: {
          where: {
            status: {
              in: ['solicitado', 'aceito', 'andamento']
            }
          }
        }
      }
    });

    if (!frota) {
      throw new NotFoundException('Frota não encontrada');
    }

    // Verificar se há corridas ativas
    if (frota.rides.length > 0) {
      throw new BadRequestException('Não é possível excluir frota com corridas ativas');
    }

    await this.prisma.frota.delete({
      where: { id }
    });

    return { message: 'Frota excluída com sucesso' };
  }

  // Alterar status da frota
  async toggleStatus(id: number, status: string) {
    const frota = await this.prisma.frota.findUnique({
      where: { id }
    });

    if (!frota) {
      throw new NotFoundException('Frota não encontrada');
    }

    return this.prisma.frota.update({
      where: { id },
      data: { status },
      include: {
        empresa: {
          select: {
            id: true,
            nome: true,
            status: true
          }
        }
      }
    });
  }

  // Buscar frotas disponíveis por tipo
  async findAvailableByType(tipoGuincho: string, veiculoTipo: string) {
    return this.prisma.frota.findMany({
      where: {
        tipoGuincho,
        veiculoTipo,
        status: 'disponivel',
        licencaValida: true,
        empresa: {
          status: 'ativa'
        }
      },
      include: {
        empresa: {
          select: {
            id: true,
            nome: true
          }
        }
      }
    });
  }

  // Estatísticas da frota
  async getStats(id: number) {
    const frota = await this.prisma.frota.findUnique({
      where: { id },
      include: {
        empresa: {
          select: {
            id: true,
            nome: true
          }
        },
        rides: {
          select: {
            status: true,
            preco: true,
            createdAt: true
          }
        }
      }
    });

    if (!frota) {
      throw new NotFoundException('Frota não encontrada');
    }

    const totalCorridas = frota.rides.length;
    const corridasConcluidas = frota.rides.filter(r => r.status === 'concluído').length;
    const faturamento = frota.rides
      .filter(r => r.status === 'concluído' && r.preco)
      .reduce((acc, r) => acc + r.preco, 0);

    // Calcular média de corridas por período
    const today = new Date();
    const lastMonth = new Date();
    lastMonth.setMonth(today.getMonth() - 1);

    const corridasUltimoMes = frota.rides.filter(r => 
      new Date(r.createdAt) >= lastMonth
    ).length;

    return {
      frota: {
        id: frota.id,
        placa: frota.placa,
        tipoGuincho: frota.tipoGuincho,
        veiculoTipo: frota.veiculoTipo,
        status: frota.status
      },
      empresa: frota.empresa,
      corridas: {
        total: totalCorridas,
        concluidas: corridasConcluidas,
        pendentes: frota.rides.filter(r => ['solicitado', 'aceito', 'andamento'].includes(r.status)).length,
        ultimoMes: corridasUltimoMes
      },
      financeiro: {
        faturamento,
        ticketMedio: corridasConcluidas > 0 ? faturamento / corridasConcluidas : 0
      },
      performance: {
        taxaConclusao: totalCorridas > 0 ? (corridasConcluidas / totalCorridas) * 100 : 0,
        mediaCorridasMes: corridasUltimoMes
      }
    };
  }
}
