import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { PricingService } from './pricing.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreatePricingRuleDto, UpdatePricingRuleDto, QuotationRequestDto } from './dto/pricing.dto';

@Controller('pricing')
export class PricingController {
  constructor(private readonly pricingService: PricingService) {}

  // Cotação pública (para clientes consultarem preço)
  @Post('quote')
  async getQuotation(@Body() quotationData: QuotationRequestDto) {
    const { categoriaGuincho, tipoVeiculo, origemLat, origemLng, destinoLat, destinoLng, emRota } = quotationData;
    
    return this.pricingService.cotarServico(
      categoriaGuincho,
      tipoVeiculo,
      origemLat,
      origemLng,
      destinoLat,
      destinoLng,
      emRota
    );
  }

  // Calcular preço com parâmetros específicos
  @Post('calculate')
  async calculatePrice(@Body() calculationData: any) {
    return this.pricingService.calcularPreco(calculationData);
  }

  // === ENDPOINTS ADMINISTRATIVOS ===

  // Listar todas as regras de preço (admin)
  @Get('rules')
  @UseGuards(JwtAuthGuard)
  async listPricingRules() {
    return this.pricingService.listarRegrasPreco();
  }

  // Criar ou atualizar regra de preço (admin)
  @Post('rules')
  @UseGuards(JwtAuthGuard)
  async createOrUpdatePricingRule(@Body() ruleData: CreatePricingRuleDto) {
    return this.pricingService.criarOuAtualizarRegra(ruleData);
  }

  // Desativar regra de preço (admin)
  @Delete('rules/:categoria/:tipo')
  @UseGuards(JwtAuthGuard)
  async deactivatePricingRule(
    @Param('categoria') categoria: string,
    @Param('tipo') tipo: string
  ) {
    return this.pricingService.desativarRegra(categoria, tipo);
  }

  // Simulação de diferentes cenários
  @Post('simulate')
  @UseGuards(JwtAuthGuard)
  async simulateScenarios(@Body() simulationData: {
    categoriaGuincho: string;
    tipoVeiculo: string;
    distancias: number[];
    emRota?: boolean;
  }) {
    const { categoriaGuincho, tipoVeiculo, distancias, emRota = false } = simulationData;
    
    const resultados = await Promise.all(
      distancias.map(async distancia => {
        const resultado = await this.pricingService.calcularPreco({
          categoriaGuincho,
          tipoVeiculo,
          distanciaKm: distancia,
          emRota
        });
        
        return {
          distancia,
          ...resultado
        };
      })
    );

    return {
      categoriaGuincho,
      tipoVeiculo,
      emRota,
      simulacoes: resultados
    };
  }

  // Buscar regra específica por ID
  @Get('rules/:id')
  @UseGuards(JwtAuthGuard)
  async getPricingRuleById(@Param('id') id: string) {
    return this.pricingService.buscarRegraPorId(parseInt(id));
  }

  // Atualizar regra específica por ID
  @Put('rules/:id')
  @UseGuards(JwtAuthGuard)
  async updatePricingRule(
    @Param('id') id: string,
    @Body() updateData: Partial<CreatePricingRuleDto>
  ) {
    return this.pricingService.atualizarRegra(parseInt(id), updateData);
  }

  // Deletar regra específica por ID
  @Delete('rules/:id')
  @UseGuards(JwtAuthGuard)
  async deletePricingRule(@Param('id') id: string) {
    return this.pricingService.deletarRegra(parseInt(id));
  }

  // Listar todas as combinações disponíveis
  @Get('rules/combinations/available')
  @UseGuards(JwtAuthGuard)
  async getAvailableCombinations() {
    return this.pricingService.listarCombinacoesDisponiveis();
  }

  // Obter estatísticas de uso das regras
  @Get('rules/stats/usage')
  @UseGuards(JwtAuthGuard)
  async getPricingRulesStats() {
    return this.pricingService.obterEstatisticasUso();
  }
}
