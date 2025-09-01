import { Body, Controller, Post, Req, Headers, Param, Get, UseGuards, Put, Query } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Request } from 'express';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  // Criar pagamento inicial (autorização + escrow)
  @Post('authorize')
  @UseGuards(JwtAuthGuard)
  async authorize(@Body() dto: CreatePaymentDto) {
    return this.paymentsService.createPayment(dto);
  }

  // Capturar pagamento (quando corrida completada)
  @Post(':id/capture')
  @UseGuards(JwtAuthGuard)
  async capture(@Param('id') paymentId: string) {
    return this.paymentsService.capturePayment(paymentId);
  }

  // Estornar pagamento (parcial ou total)
  @Post(':id/refund')
  @UseGuards(JwtAuthGuard)
  async refund(
    @Param('id') paymentId: string,
    @Body() body: { amount: number; reason: string }
  ) {
    return this.paymentsService.refundPayment(paymentId, body.amount, body.reason);
  }

  // Histórico de repasses do motorista
  @Get('drivers/:driverId/payouts')
  @UseGuards(JwtAuthGuard)
  async getDriverPayouts(
    @Param('driverId') driverId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string
  ) {
    const pageNum = page ? parseInt(page) : 1;
    const limitNum = limit ? parseInt(limit) : 20;
    return this.paymentsService.getDriverPayouts(driverId, pageNum, limitNum);
  }

  // Webhook endpoint para todos os provedores (público, sem auth)
  @Post('webhook')
  async webhook(@Req() req: Request, @Headers() headers) {
    return this.paymentsService.handleWebhook(req, headers);
  }

  // Buscar detalhes de um pagamento
  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async get(@Param('id') id: string) {
    return this.paymentsService.getPayment(id);
  }

  // Listar pagamentos de uma corrida
  @Get('ride/:rideId')
  @UseGuards(JwtAuthGuard)
  async getRidePayments(@Param('rideId') rideId: string) {
    return this.paymentsService.getRidePayments(rideId);
  }

  // Simular confirmação de pagamento (apenas para testes MVP)
  @Post(':id/simulate-confirmation')
  @UseGuards(JwtAuthGuard)
  async simulateConfirmation(@Param('id') id: string) {
    return this.paymentsService.simulatePaymentConfirmation(id);
  }

  // LEGACY: manter compatibilidade com implementação anterior
  @Post('create')
  @UseGuards(JwtAuthGuard)
  async create(@Body() dto: CreatePaymentDto) {
    return this.paymentsService.createPayment(dto);
  }
}
