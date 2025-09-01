import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

export interface CalculoPrecosOptions {
  categoriaGuincho: string;
  tipoVeiculo: string;
  distanciaKm: number;
  emRota?: boolean;
  taxasAdicionais?: {
    noturno?: boolean;
    feriado?: boolean;
    emergencia?: boolean;
  };
}

export interface ResultadoCalculo {
  valorBase: number;
  valorSaida: number;
  valorKmExcedente: number;
  valorTotal: number;
  detalhes: {
    categoriaGuincho: string;
    tipoVeiculo: string;
    distanciaKm: number;
    emRota: boolean;
    kmInclusos: number;
    kmExcedente: number;
    valorKmUnitario: number;
    taxasAdicionais?: any;
  };
}

@Injectable()
export class PricingService {
  constructor(private prisma: PrismaService) {}

  // Função principal de cálculo de preços
  async calcularPreco(options: CalculoPrecosOptions): Promise<ResultadoCalculo> {
    const { categoriaGuincho, tipoVeiculo, distanciaKm, emRota = false, taxasAdicionais } = options;

    // Buscar regra de preço
    const preco = await this.prisma.pricingRule.findUnique({
      where: {
        categoriaGuincho_tipoVeiculo: {
          categoriaGuincho,
          tipoVeiculo
        }
      }
    });

    if (!preco) {
      throw new NotFoundException(
        `Tabela de preço não encontrada para categoria: ${categoriaGuincho}, tipo: ${tipoVeiculo}`
      );
    }

    if (!preco.isActive) {
      throw new BadRequestException('Tabela de preço não está ativa');
    }

    let valorBase = 0;
    let valorSaida = 0;
    let valorKmExcedente = 0;
    let kmExcedente = 0;

    if (emRota) {
      // 🔹 Cenário 2: Guincho já em rota - não cobra taxa de saída
      valorBase = distanciaKm * preco.valorKm;
      valorKmExcedente = valorBase;
    } else {
      // 🔹 Cenário 1: Guincho saindo da base - cobra taxa de saída
      valorSaida = preco.valorSaida;
      
      if (distanciaKm <= preco.kmInclusoSaida) {
        // Distância coberta pela taxa de saída
        valorBase = valorSaida;
      } else {
        // Há quilometragem excedente
        kmExcedente = distanciaKm - preco.kmInclusoSaida;
        valorKmExcedente = kmExcedente * preco.valorKm;
        valorBase = valorSaida + valorKmExcedente;
      }
    }

    // Aplicar taxas adicionais se houver
    let valorTaxasAdicionais = 0;
    const detalheTaxas: any = {};

    if (taxasAdicionais) {
      if (taxasAdicionais.noturno) {
        const taxaNoturno = valorBase * 0.3; // 30% adicional noturno
        valorTaxasAdicionais += taxaNoturno;
        detalheTaxas.noturno = { percentual: 30, valor: taxaNoturno };
      }

      if (taxasAdicionais.feriado) {
        const taxaFeriado = valorBase * 0.5; // 50% adicional feriado
        valorTaxasAdicionais += taxaFeriado;
        detalheTaxas.feriado = { percentual: 50, valor: taxaFeriado };
      }

      if (taxasAdicionais.emergencia) {
        const taxaEmergencia = valorBase * 0.2; // 20% adicional emergência
        valorTaxasAdicionais += taxaEmergencia;
        detalheTaxas.emergencia = { percentual: 20, valor: taxaEmergencia };
      }
    }

    const valorTotal = valorBase + valorTaxasAdicionais;

    return {
      valorBase,
      valorSaida,
      valorKmExcedente,
      valorTotal: Math.round(valorTotal * 100) / 100, // Arredondar para 2 casas decimais
      detalhes: {
        categoriaGuincho,
        tipoVeiculo,
        distanciaKm,
        emRota,
        kmInclusos: preco.kmInclusoSaida,
        kmExcedente,
        valorKmUnitario: preco.valorKm,
        ...(Object.keys(detalheTaxas).length > 0 && { taxasAdicionais: detalheTaxas })
      }
    };
  }

  // Cotação simples (para exibir ao cliente antes de confirmar)
  async cotarServico(
    categoriaGuincho: string,
    tipoVeiculo: string,
    origemLat: number,
    origemLng: number,
    destinoLat: number,
    destinoLng: number,
    emRota: boolean = false
  ) {
    // Calcular distância (aqui seria integração com Google Maps ou similar)
    const distanciaKm = this.calcularDistancia(origemLat, origemLng, destinoLat, destinoLng);
    
    // Distância ida + volta
    const distanciaTotal = distanciaKm * 2;

    const resultado = await this.calcularPreco({
      categoriaGuincho,
      tipoVeiculo,
      distanciaKm: distanciaTotal,
      emRota
    });

    return {
      ...resultado,
      distanciaSimples: distanciaKm,
      distanciaTotal,
      tempoEstimado: this.calcularTempoEstimado(distanciaKm),
      validadeOrcamento: new Date(Date.now() + 30 * 60 * 1000) // 30 minutos
    };
  }

  // Listar todas as regras de preço ativas
  async listarRegrasPreco() {
    return this.prisma.pricingRule.findMany({
      where: { isActive: true },
      orderBy: [
        { categoriaGuincho: 'asc' },
        { tipoVeiculo: 'asc' }
      ]
    });
  }

  // Criar ou atualizar regra de preço
  async criarOuAtualizarRegra(data: {
    categoriaGuincho: string;
    tipoVeiculo: string;
    valorSaida: number;
    kmInclusoSaida?: number;
    valorKm: number;
  }) {
    const { categoriaGuincho, tipoVeiculo, valorSaida, kmInclusoSaida = 40, valorKm } = data;

    return this.prisma.pricingRule.upsert({
      where: {
        categoriaGuincho_tipoVeiculo: {
          categoriaGuincho,
          tipoVeiculo
        }
      },
      update: {
        valorSaida,
        kmInclusoSaida,
        valorKm,
        updatedAt: new Date()
      },
      create: {
        categoriaGuincho,
        tipoVeiculo,
        valorSaida,
        kmInclusoSaida,
        valorKm
      }
    });
  }

  // Desativar regra de preço
  async desativarRegra(categoriaGuincho: string, tipoVeiculo: string) {
    return this.prisma.pricingRule.update({
      where: {
        categoriaGuincho_tipoVeiculo: {
          categoriaGuincho,
          tipoVeiculo
        }
      },
      data: { isActive: false }
    });
  }

  // Função auxiliar para calcular distância (fórmula de Haversine)
  private calcularDistancia(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371; // Raio da Terra em km
    const dLat = this.degreesToRadians(lat2 - lat1);
    const dLng = this.degreesToRadians(lng2 - lng1);
    
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.degreesToRadians(lat1)) * Math.cos(this.degreesToRadians(lat2)) * 
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distancia = R * c;

    return Math.round(distancia * 100) / 100; // Arredondar para 2 casas decimais
  }

  private degreesToRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  // Calcular tempo estimado (média de 60 km/h)
  private calcularTempoEstimado(distanciaKm: number): number {
    const velocidadeMedia = 60; // km/h
    const tempoHoras = distanciaKm / velocidadeMedia;
    return Math.round(tempoHoras * 60); // retorna em minutos
  }

  // Verificar se é horário noturno (22h às 6h)
  verificarHorarioNoturno(data?: Date): boolean {
    const agora = data || new Date();
    const hora = agora.getHours();
    return hora >= 22 || hora <= 6;
  }

  // Verificar se é feriado (lista básica - em produção seria uma API ou tabela)
  verificarFeriado(data?: Date): boolean {
    const agora = data || new Date();
    const feriados = [
      '01-01', // Ano Novo
      '04-21', // Tiradentes
      '09-07', // Independência
      '10-12', // Nossa Senhora Aparecida
      '11-02', // Finados
      '11-15', // Proclamação da República
      '12-25'  // Natal
    ];
    
    const meseDia = `${String(agora.getMonth() + 1).padStart(2, '0')}-${String(agora.getDate()).padStart(2, '0')}`;
    return feriados.includes(meseDia);
  }

  // Buscar regra por ID
  async buscarRegraPorId(id: number) {
    const regra = await this.prisma.pricingRule.findUnique({
      where: { id }
    });

    if (!regra) {
      throw new Error('Regra de preço não encontrada');
    }

    return regra;
  }

  // Atualizar regra por ID
  async atualizarRegra(id: number, updateData: Partial<{
    categoriaGuincho: string;
    tipoVeiculo: string;
    valorSaida: number;
    valorKm: number;
    kmIncluso: number;
    isActive: boolean;
  }>) {
    const regra = await this.prisma.pricingRule.findUnique({
      where: { id }
    });

    if (!regra) {
      throw new Error('Regra de preço não encontrada');
    }

    return this.prisma.pricingRule.update({
      where: { id },
      data: updateData
    });
  }

  // Deletar regra por ID
  async deletarRegra(id: number) {
    const regra = await this.prisma.pricingRule.findUnique({
      where: { id }
    });

    if (!regra) {
      throw new Error('Regra de preço não encontrada');
    }

    await this.prisma.pricingRule.delete({
      where: { id }
    });

    return { message: 'Regra de preço excluída com sucesso' };
  }

  // Listar combinações disponíveis
  async listarCombinacoesDisponiveis() {
    const categorias = ['leve', 'pesado', 'plataforma', 'munck'];
    const tipos = ['carro', 'moto', 'van', 'caminhao'];

    const regrasExistentes = await this.prisma.pricingRule.findMany({
      where: { isActive: true },
      select: {
        categoriaGuincho: true,
        tipoVeiculo: true
      }
    });

    const combinacoesExistentes = regrasExistentes.map(r => `${r.categoriaGuincho}-${r.tipoVeiculo}`);

    const combinacoesDisponiveis = [];
    for (const categoria of categorias) {
      for (const tipo of tipos) {
        const combinacao = `${categoria}-${tipo}`;
        if (!combinacoesExistentes.includes(combinacao)) {
          combinacoesDisponiveis.push({
            categoriaGuincho: categoria,
            tipoVeiculo: tipo
          });
        }
      }
    }

    return {
      total: combinacoesDisponiveis.length,
      combinacoes: combinacoesDisponiveis
    };
  }

  // Obter estatísticas de uso das regras
  async obterEstatisticasUso() {
    const regras = await this.prisma.pricingRule.findMany({
      where: { isActive: true }
    });

    const estatisticas = {
      totalRegras: regras.length,
      categorias: {} as Record<string, number>,
      tipos: {} as Record<string, number>,
      valorMedio: {
        saida: 0,
        km: 0
      },
      rangos: {
        menorSaida: 0,
        maiorSaida: 0,
        menorKm: 0,
        maiorKm: 0
      }
    };

    if (regras.length > 0) {
      // Contar por categoria e tipo
      regras.forEach(regra => {
        estatisticas.categorias[regra.categoriaGuincho] = (estatisticas.categorias[regra.categoriaGuincho] || 0) + 1;
        estatisticas.tipos[regra.tipoVeiculo] = (estatisticas.tipos[regra.tipoVeiculo] || 0) + 1;
      });

      // Calcular médias
      const somaValorSaida = regras.reduce((acc, regra) => acc + regra.valorSaida, 0);
      const somaValorKm = regras.reduce((acc, regra) => acc + regra.valorKm, 0);
      
      estatisticas.valorMedio.saida = somaValorSaida / regras.length;
      estatisticas.valorMedio.km = somaValorKm / regras.length;

      // Encontrar rangos
      const valoresSaida = regras.map(r => r.valorSaida);
      const valoresKm = regras.map(r => r.valorKm);

      estatisticas.rangos.menorSaida = Math.min(...valoresSaida);
      estatisticas.rangos.maiorSaida = Math.max(...valoresSaida);
      estatisticas.rangos.menorKm = Math.min(...valoresKm);
      estatisticas.rangos.maiorKm = Math.max(...valoresKm);
    }

    return estatisticas;
  }
}
