import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { WhatsAppService } from '../whatsapp/whatsapp.service';
import { CreateRetornoDto, UpdateRetornoDto, CreateReservaDto, CalcularPrecoDto } from './dto/retorno.dto';

@Injectable()
export class RetornosService {
  private readonly logger = new Logger(RetornosService.name);

  constructor(
    private prisma: PrismaService,
    private whatsAppService: WhatsAppService
  ) {}

  // =====================================
  // GESTÃO DE RETORNOS PLANEJADOS
  // =====================================

  async create(createRetornoDto: CreateRetornoDto, empresaId: number) {
    // Buscar dados da categoria para valorKm padrão
    const categoria = await this.prisma.categoriaGuincho.findUnique({
      where: { id: createRetornoDto.categoriaId }
    });

    if (!categoria) {
      throw new NotFoundException('Categoria de guincho não encontrada');
    }

    // Usar valorKm da categoria se não fornecido
    const valorKm = createRetornoDto.valorKm || categoria.valorKm;
    
    // Calcular valor estimado se distância fornecida
    const valorEstimado = createRetornoDto.distanciaKm 
      ? createRetornoDto.distanciaKm * valorKm 
      : null;

    const retorno = await this.prisma.retornoPlanejado.create({
      data: {
        ...createRetornoDto,
        empresaId,
        valorKm,
        valorEstimado,
        dataHoraSaida: new Date(createRetornoDto.dataHoraSaida),
      },
      include: {
        empresa: true,
        categoria: true,
        reservas: {
          include: {
            empresaSolicitante: true
          }
        }
      }
    });

    // Publicar no WhatsApp se solicitado
    if (createRetornoDto.publicarWhatsApp) {
      await this.publishRetornoToWhatsApp(retorno);
    }

    return retorno;
  }

  async findAll(empresaId?: number, filters?: any) {
    const where: any = {};
    
    // Multi-tenant: filtrar por empresa se não for SUPER_ADMIN
    if (empresaId) {
      where.empresaId = empresaId;
    }

    // Filtros adicionais
    if (filters?.status) {
      where.status = filters.status;
    }
    
    if (filters?.categoriaId) {
      where.categoriaId = filters.categoriaId;
    }

    if (filters?.dataInicio && filters?.dataFim) {
      where.dataHoraSaida = {
        gte: new Date(filters.dataInicio),
        lte: new Date(filters.dataFim)
      };
    }

    return this.prisma.retornoPlanejado.findMany({
      where,
      include: {
        empresa: true,
        categoria: true,
        reservas: {
          include: {
            empresaSolicitante: true
          }
        }
      },
      orderBy: {
        dataHoraSaida: 'asc'
      }
    });
  }

  async findOne(id: number, empresaId?: number) {
    const where: any = { id };
    
    // Multi-tenant: verificar se pertence à empresa
    if (empresaId) {
      where.empresaId = empresaId;
    }

    const retorno = await this.prisma.retornoPlanejado.findUnique({
      where,
      include: {
        empresa: true,
        categoria: true,
        reservas: {
          include: {
            empresaSolicitante: true
          }
        }
      }
    });

    if (!retorno) {
      throw new NotFoundException('Retorno não encontrado');
    }

    return retorno;
  }

  async update(id: number, updateRetornoDto: UpdateRetornoDto, empresaId?: number) {
    // Verificar se existe e pertence à empresa
    await this.findOne(id, empresaId);

    const updateData: any = { ...updateRetornoDto };
    
    if (updateRetornoDto.dataHoraSaida) {
      updateData.dataHoraSaida = new Date(updateRetornoDto.dataHoraSaida);
    }

    // Recalcular valor estimado se distância ou valorKm mudaram
    if (updateRetornoDto.distanciaKm || updateRetornoDto.valorKm) {
      const retornoAtual = await this.prisma.retornoPlanejado.findUnique({
        where: { id },
        include: { categoria: true }
      });

      const distancia = updateRetornoDto.distanciaKm || retornoAtual.distanciaKm;
      const valorKm = updateRetornoDto.valorKm || retornoAtual.valorKm;
      
      if (distancia && valorKm) {
        updateData.valorEstimado = distancia * valorKm;
      }
    }

    return this.prisma.retornoPlanejado.update({
      where: { id },
      data: updateData,
      include: {
        empresa: true,
        categoria: true,
        reservas: {
          include: {
            empresaSolicitante: true
          }
        }
      }
    });
  }

  async remove(id: number, empresaId?: number) {
    // Verificar se existe e pertence à empresa
    await this.findOne(id, empresaId);

    // Verificar se há reservas ativas
    const reservasAtivas = await this.prisma.reservaRetorno.count({
      where: {
        retornoId: id,
        status: { in: ['solicitado', 'confirmado'] }
      }
    });

    if (reservasAtivas > 0) {
      throw new BadRequestException('Não é possível excluir retorno com reservas ativas');
    }

    return this.prisma.retornoPlanejado.delete({
      where: { id }
    });
  }

  // =====================================
  // GESTÃO DE RESERVAS
  // =====================================

  async createReserva(createReservaDto: CreateReservaDto, empresaSolicitanteId: number) {
    // Verificar se o retorno existe e tem vagas
    const retorno = await this.prisma.retornoPlanejado.findUnique({
      where: { id: createReservaDto.retornoId },
      include: { categoria: true }
    });

    if (!retorno) {
      throw new NotFoundException('Retorno não encontrado');
    }

    if (retorno.vagasOcupadas >= retorno.vagasDisponiveis) {
      throw new BadRequestException('Retorno sem vagas disponíveis');
    }

    // Verificar se a empresa não está tentando reservar seu próprio retorno
    if (retorno.empresaId === empresaSolicitanteId) {
      throw new BadRequestException('Não é possível reservar vaga no próprio retorno');
    }

    // Calcular valores do trecho se fornecidos
    const valorKmTrecho = createReservaDto.valorKmTrecho || retorno.valorKm;
    const valorEstimadoTrecho = createReservaDto.distanciaTrechoKm 
      ? createReservaDto.distanciaTrechoKm * valorKmTrecho 
      : null;

    // Criar a reserva
    const reserva = await this.prisma.reservaRetorno.create({
      data: {
        ...createReservaDto,
        empresaSolicitanteId,
        valorKmTrecho,
        valorEstimadoTrecho,
      },
      include: {
        retorno: {
          include: {
            empresa: true,
            categoria: true
          }
        },
        empresaSolicitante: true
      }
    });

    // Atualizar vagas ocupadas
    await this.prisma.retornoPlanejado.update({
      where: { id: createReservaDto.retornoId },
      data: {
        vagasOcupadas: {
          increment: 1
        }
      }
    });

    return reserva;
  }

  async findReservas(retornoId?: number, empresaId?: number) {
    const where: any = {};
    
    if (retornoId) {
      where.retornoId = retornoId;
    }

    if (empresaId) {
      where.OR = [
        { empresaSolicitanteId: empresaId },
        { retorno: { empresaId } }
      ];
    }

    return this.prisma.reservaRetorno.findMany({
      where,
      include: {
        retorno: {
          include: {
            empresa: true,
            categoria: true
          }
        },
        empresaSolicitante: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
  }

  async updateReserva(id: number, status: string, empresaId?: number) {
    const reserva = await this.prisma.reservaRetorno.findUnique({
      where: { id },
      include: {
        retorno: true
      }
    });

    if (!reserva) {
      throw new NotFoundException('Reserva não encontrada');
    }

    // Verificar permissão: empresa do retorno ou empresa solicitante
    if (empresaId && 
        reserva.retorno.empresaId !== empresaId && 
        reserva.empresaSolicitanteId !== empresaId) {
      throw new BadRequestException('Sem permissão para alterar esta reserva');
    }

    // Se cancelando reserva confirmada, liberar vaga
    if (status === 'cancelado' && reserva.status === 'confirmado') {
      await this.prisma.retornoPlanejado.update({
        where: { id: reserva.retornoId },
        data: {
          vagasOcupadas: {
            decrement: 1
          }
        }
      });
    }

    return this.prisma.reservaRetorno.update({
      where: { id },
      data: { status },
      include: {
        retorno: {
          include: {
            empresa: true,
            categoria: true
          }
        },
        empresaSolicitante: true
      }
    });
  }

  // =====================================
  // CÁLCULO DE PREÇOS
  // =====================================

  async calcularPreco(calcularPrecoDto: CalcularPrecoDto) {
    const categoria = await this.prisma.categoriaGuincho.findUnique({
      where: { id: calcularPrecoDto.categoriaId }
    });

    if (!categoria) {
      throw new NotFoundException('Categoria não encontrada');
    }

    // Se distância não fornecida, retornar apenas valor/km para referência
    if (!calcularPrecoDto.distanciaKm) {
      return {
        valorKm: categoria.valorKm,
        message: 'Valor por quilômetro da categoria. Informe a distância para cálculo total.'
      };
    }

    const valorTotal = calcularPrecoDto.distanciaKm * categoria.valorKm;

    return {
      origem: calcularPrecoDto.origem,
      destino: calcularPrecoDto.destino,
      distanciaKm: calcularPrecoDto.distanciaKm,
      categoria: categoria.nome,
      valorKm: categoria.valorKm,
      valorTotal,
      observacao: 'Cálculo baseado apenas em km da categoria (sem taxa de saída)'
    };
  }

  // =====================================
  // RELATÓRIOS E ESTATÍSTICAS
  // =====================================

  async getEstatisticas(empresaId?: number) {
    const where: any = {};
    if (empresaId) {
      where.empresaId = empresaId;
    }

    const [
      totalRetornos,
      retornosAtivos,
      totalReservas,
      reservasConfirmadas
    ] = await Promise.all([
      this.prisma.retornoPlanejado.count({ where }),
      this.prisma.retornoPlanejado.count({ 
        where: { ...where, status: 'ativo' } 
      }),
      this.prisma.reservaRetorno.count({
        where: empresaId ? {
          OR: [
            { empresaSolicitanteId: empresaId },
            { retorno: { empresaId } }
          ]
        } : {}
      }),
      this.prisma.reservaRetorno.count({
        where: {
          status: 'confirmado',
          ...(empresaId ? {
            OR: [
              { empresaSolicitanteId: empresaId },
              { retorno: { empresaId } }
            ]
          } : {})
        }
      })
    ]);

    return {
      totalRetornos,
      retornosAtivos,
      totalReservas,
      reservasConfirmadas,
      taxaOcupacao: totalReservas > 0 ? (reservasConfirmadas / totalReservas * 100).toFixed(1) : 0
    };
  }

  // =====================================
  // INTEGRAÇÃO WHATSAPP
  // =====================================

  async publishRetornoToWhatsApp(retorno: any): Promise<boolean> {
    try {
      this.logger.log(`📱 Publishing retorno ${retorno.id} to WhatsApp groups`);
      
      const success = await this.whatsAppService.publishRetornoToGroups(retorno);
      
      if (success) {
        // Atualizar o status de publicação no banco
        await this.prisma.retornoPlanejado.update({
          where: { id: retorno.id },
          data: { publicadoWhatsApp: true }
        });
        
        this.logger.log(`✅ Retorno ${retorno.id} published to WhatsApp successfully`);
      }
      
      return success;
    } catch (error) {
      this.logger.error(`❌ Failed to publish retorno ${retorno.id} to WhatsApp: ${error.message}`);
      return false;
    }
  }

  async republishToWhatsApp(id: number, empresaId?: number): Promise<boolean> {
    const retorno = await this.findOne(id, empresaId);
    if (!retorno) {
      throw new NotFoundException('Retorno não encontrado');
    }

    return this.publishRetornoToWhatsApp(retorno);
  }
}
