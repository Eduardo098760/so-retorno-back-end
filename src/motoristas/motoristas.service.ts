import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateMotoristaDto, UpdateMotoristaDto } from './dto/create-motorista.dto';

@Injectable()
export class MotoristasService {
  constructor(private prisma: PrismaService) {}

  // Listar todos os motoristas
  async findAll() {
    return this.prisma.motorista.findMany({
      orderBy: { createdAt: 'desc' }
    });
  }

  // Buscar motorista por ID
  async findOne(id: number) {
    const motorista = await this.prisma.motorista.findUnique({
      where: { id }
    });

    if (!motorista) {
      throw new NotFoundException('Motorista não encontrado');
    }

    return motorista;
  }

  // Criar novo motorista
  async create(createMotoristaDto: CreateMotoristaDto) {
    try {
      return await this.prisma.motorista.create({
        data: createMotoristaDto
      });
    } catch (error) {
      if (error.code === 'P2002') {
        throw new BadRequestException('Documento já está em uso');
      }
      throw error;
    }
  }

  // Atualizar motorista
  async update(id: number, updateMotoristaDto: UpdateMotoristaDto) {
    const motorista = await this.prisma.motorista.findUnique({
      where: { id }
    });

    if (!motorista) {
      throw new NotFoundException('Motorista não encontrado');
    }

    try {
      return await this.prisma.motorista.update({
        where: { id },
        data: updateMotoristaDto
      });
    } catch (error) {
      if (error.code === 'P2002') {
        throw new BadRequestException('Documento já está em uso');
      }
      throw error;
    }
  }

  // Deletar motorista
  async remove(id: number) {
    const motorista = await this.prisma.motorista.findUnique({
      where: { id }
    });

    if (!motorista) {
      throw new NotFoundException('Motorista não encontrado');
    }

    await this.prisma.motorista.delete({
      where: { id }
    });

    return { message: 'Motorista excluído com sucesso' };
  }

  // Alterar status do motorista
  async toggleStatus(id: number, status: string) {
    const motorista = await this.prisma.motorista.findUnique({
      where: { id }
    });

    if (!motorista) {
      throw new NotFoundException('Motorista não encontrado');
    }

    return this.prisma.motorista.update({
      where: { id },
      data: { status }
    });
  }

  // Alterar status online do motorista
  async toggleOnline(id: number, online: boolean) {
    const motorista = await this.prisma.motorista.findUnique({
      where: { id }
    });

    if (!motorista) {
      throw new NotFoundException('Motorista não encontrado');
    }

    if (motorista.status !== 'ativo') {
      throw new BadRequestException('Motorista inativo não pode ficar online');
    }

    return this.prisma.motorista.update({
      where: { id },
      data: { online }
    });
  }

  // Buscar motoristas disponíveis por tipo
  async findAvailableByType(tipoGuincho: string, veiculoTipo: string) {
    return this.prisma.motorista.findMany({
      where: {
        tipoGuincho,
        veiculoTipo,
        online: true,
        status: 'ativo'
      }
    });
  }

  // Buscar motoristas online
  async findOnline() {
    return this.prisma.motorista.findMany({
      where: {
        online: true,
        status: 'ativo'
      }
    });
  }

  // Estatísticas do motorista
  async getStats(id: number) {
    const motorista = await this.prisma.motorista.findUnique({
      where: { id }
    });

    if (!motorista) {
      throw new NotFoundException('Motorista não encontrado');
    }

    // Como motoristas independentes não têm corridas diretamente associadas
    // (isso seria feito através da tabela User/Driver), retornamos info básica
    return {
      motorista: {
        id: motorista.id,
        nome: motorista.nome,
        tipoGuincho: motorista.tipoGuincho,
        veiculoTipo: motorista.veiculoTipo,
        online: motorista.online,
        status: motorista.status
      },
      info: {
        cadastro: motorista.createdAt,
        ultimaAtualizacao: motorista.updatedAt
      }
    };
  }
}
