import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateEmpresaDto, UpdateEmpresaDto } from './dto/create-empresa.dto';

@Injectable()
export class EmpresasService {
  constructor(private prisma: PrismaService) {}

  // Listar todas as empresas
  async findAll() {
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
        _count: {
          select: {
            frotas: true,
            rides: true
          }
        }
      }
    });
  }

  // Buscar empresa por ID
  async findOne(id: number) {
    const empresa = await this.prisma.empresa.findUnique({
      where: { id },
      include: {
        frotas: true,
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
            frotas: true,
            rides: true
          }
        }
      }
    });

    if (!empresa) {
      throw new NotFoundException('Empresa não encontrada');
    }

    return empresa;
  }

  // Criar nova empresa
  async create(createEmpresaDto: CreateEmpresaDto) {
    try {
      return await this.prisma.empresa.create({
        data: createEmpresaDto,
        include: {
          frotas: true,
          _count: {
            select: {
              frotas: true,
              rides: true
            }
          }
        }
      });
    } catch (error) {
      if (error.code === 'P2002') {
        throw new BadRequestException('CNPJ já está em uso');
      }
      throw error;
    }
  }

  // Atualizar empresa
  async update(id: number, updateEmpresaDto: UpdateEmpresaDto) {
    const empresa = await this.prisma.empresa.findUnique({
      where: { id }
    });

    if (!empresa) {
      throw new NotFoundException('Empresa não encontrada');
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
              rides: true
            }
          }
        }
      });
    } catch (error) {
      if (error.code === 'P2002') {
        throw new BadRequestException('CNPJ já está em uso');
      }
      throw error;
    }
  }

  // Deletar empresa
  async remove(id: number) {
    const empresa = await this.prisma.empresa.findUnique({
      where: { id },
      include: {
        frotas: true,
        rides: true
      }
    });

    if (!empresa) {
      throw new NotFoundException('Empresa não encontrada');
    }

    // Verificar se há frotas ou corridas ativas
    if (empresa.frotas.length > 0) {
      throw new BadRequestException('Não é possível excluir empresa com frotas cadastradas');
    }

    if (empresa.rides.length > 0) {
      throw new BadRequestException('Não é possível excluir empresa com corridas associadas');
    }

    await this.prisma.empresa.delete({
      where: { id }
    });

    return { message: 'Empresa excluída com sucesso' };
  }

  // Alterar status da empresa
  async toggleStatus(id: number, status: string) {
    const empresa = await this.prisma.empresa.findUnique({
      where: { id }
    });

    if (!empresa) {
      throw new NotFoundException('Empresa não encontrada');
    }

    return this.prisma.empresa.update({
      where: { id },
      data: { status },
      include: {
        frotas: true,
        _count: {
          select: {
            frotas: true,
            rides: true
          }
        }
      }
    });
  }

  // Estatísticas da empresa
  async getStats(id: number) {
    const empresa = await this.prisma.empresa.findUnique({
      where: { id }
    });

    if (!empresa) {
      throw new NotFoundException('Empresa não encontrada');
    }

    const stats = await this.prisma.empresa.findUnique({
      where: { id },
      include: {
        frotas: {
          select: {
            status: true,
            tipoGuincho: true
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

    const totalFrotas = stats.frotas.length;
    const frotasDisponiveis = stats.frotas.filter(f => f.status === 'disponivel').length;
    const frotasOcupadas = stats.frotas.filter(f => f.status === 'ocupado').length;

    const totalCorridas = stats.rides.length;
    const corridasConcluidas = stats.rides.filter(r => r.status === 'concluído').length;
    const faturamentoTotal = stats.rides
      .filter(r => r.status === 'concluído' && r.preco)
      .reduce((acc, r) => acc + r.preco, 0);

    return {
      empresa: {
        id: empresa.id,
        nome: empresa.nome,
        status: empresa.status
      },
      frotas: {
        total: totalFrotas,
        disponiveis: frotasDisponiveis,
        ocupadas: frotasOcupadas,
        manutencao: stats.frotas.filter(f => f.status === 'manutencao').length
      },
      corridas: {
        total: totalCorridas,
        concluidas: corridasConcluidas,
        pendentes: stats.rides.filter(r => ['solicitado', 'aceito', 'andamento'].includes(r.status)).length
      },
      financeiro: {
        faturamento: faturamentoTotal,
        ticketMedio: corridasConcluidas > 0 ? faturamentoTotal / corridasConcluidas : 0
      }
    };
  }
}
