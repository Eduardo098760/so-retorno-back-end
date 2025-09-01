import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { StripeStrategy } from './strategies/stripe.strategy';
import { MercadoPagoStrategy } from './strategies/mercadopago.strategy';
import { Cron } from '@nestjs/schedule';

export enum PaymentMethod {
  PIX = 'PIX',
  CARD = 'CARD',
  BOLETO = 'BOLETO',
  WALLET = 'WALLET'
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  AUTHORIZED = 'AUTHORIZED',
  CAPTURED = 'CAPTURED',
  REFUNDED = 'REFUNDED',
  FAILED = 'FAILED'
}   

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);
  private readonly PLATFORM_FEE_PERCENTAGE = 0.20; // 20% da plataforma (80% motorista)
  private provider: 'stripe' | 'mercadopago' | null = null;
  private stripeStrategy: StripeStrategy | null = null;
  private mpStrategy: MercadoPagoStrategy | null = null;

  constructor(private prisma: PrismaService) {
    const p = (process.env.PAYMENT_PROVIDER || 'stripe').toLowerCase();
    if (p !== 'stripe' && p !== 'mercadopago') {
      this.provider = 'stripe';
    } else {
      this.provider = p as 'stripe' | 'mercadopago';
    }

    if (this.provider === 'stripe' && process.env.STRIPE_SECRET_KEY) {
      this.stripeStrategy = new StripeStrategy(process.env.STRIPE_SECRET_KEY);
    }
    if (this.provider === 'mercadopago' && process.env.MERCADOPAGO_ACCESS_TOKEN) {
      this.mpStrategy = new MercadoPagoStrategy(process.env.MERCADOPAGO_ACCESS_TOKEN);
    }
  }

  // Cria registro de pagamento e invoca o provedor para gerar instruções
  async createPayment(dto: CreatePaymentDto) {
    // validações mínimas
    if (dto.amount <= 0) throw new BadRequestException('Valor inválido');

    // Verificar se a corrida existe
    const ride = await this.prisma.ride.findUnique({ where: { id: dto.rideId } });
    if (!ride) throw new BadRequestException('Corrida não encontrada');

    // calcula fee e repasse
    const platformFeePercent = this.PLATFORM_FEE_PERCENTAGE; // 20% plataforma, 80% motorista
    const platformFee = parseFloat((dto.amount * platformFeePercent).toFixed(2));
    const driverAmount = parseFloat((dto.amount - platformFee).toFixed(2));

    // criar pagamento PENDING com escrow
    const payment = await this.prisma.payment.create({
      data: {
        rideId: dto.rideId,
        amount: dto.amount,
        currency: dto.currency || 'BRL',
        method: dto.method,
        provider: this.provider,
        status: PaymentStatus.PENDING,
        platformFee,
        driverAmount,
      },
    });

    // chamar o provedor
    if (this.provider === 'stripe' && this.stripeStrategy) {
      const intent = await this.stripeStrategy.createPaymentIntent(payment.amount, payment.currency, {
        paymentId: payment.id,
        rideId: payment.rideId,
      });
      
      // salvar providerPaymentId e escrowId
      await this.prisma.payment.update({
        where: { id: payment.id },
        data: { 
          providerPaymentId: intent.id,
          escrowId: `escrow_${intent.id}`, // simulando escrow ID
          status: PaymentStatus.AUTHORIZED
        },
      });

      return {
        provider: 'stripe',
        clientSecret: intent.client_secret,
        paymentId: payment.id,
        amount: payment.amount,
        currency: payment.currency,
      };
    }

    if (this.provider === 'mercadopago' && this.mpStrategy) {
      const resp = await this.mpStrategy.createPreference({
        amount: payment.amount,
        currency: payment.currency,
        external_reference: payment.id,
        description: `Pagamento Guincho - Ride ${payment.rideId}`,
      });
      
      // MercadoPago retorna init_point e id
      await this.prisma.payment.update({
        where: { id: payment.id },
        data: { providerPaymentId: String(resp.id) },
      });

      return {
        provider: 'mercadopago',
        initPoint: resp.init_point,
        sandbox: resp.sandbox_init_point || null,
        paymentId: payment.id,
        amount: payment.amount,
        currency: payment.currency,
      };
    }

    // fallback: provider não configurado, retorna instruções de PIX dummy
    return {
      provider: 'mock',
      paymentId: payment.id,
      amount: payment.amount,
      currency: payment.currency,
      instructions: `Simulate payment of ${payment.amount} ${payment.currency} to platform (mock).`,
    };
  }

  // Busca pagamento
  async getPayment(id: string) {
    return this.prisma.payment.findUnique({ 
      where: { id: parseInt(id) },
      include: {
        ride: {
          include: {
            client: { select: { id: true, name: true, email: true } },
            driver: { select: { id: true, name: true, email: true } }
          }
        }
      }
    });
  }

  // Lista pagamentos de uma corrida
  async getRidePayments(rideId: string) {
    return this.prisma.payment.findMany({
      where: { rideId: parseInt(rideId) },
      orderBy: { createdAt: 'desc' }
    });
  }

  // Webhook handler: recebe eventos de Stripe/MercadoPago e atualiza o status no banco
  async handleWebhook(req: any, headers: any) {
    this.logger.log('Webhook recebido', { provider: this.provider });

    // Para Stripe, use constructEvent com raw body + signature header
    if (this.provider === 'stripe' && this.stripeStrategy) {
      const sig = headers['stripe-signature'] || headers['Stripe-Signature'];
      try {
        const event = req.body;
        await this.processStripeEvent(event);
        return { received: true };
      } catch (err) {
        this.logger.error('Stripe webhook error', err);
        return { error: String(err) };
      }
    }

    // MercadoPago webhook
    if (this.provider === 'mercadopago' && this.mpStrategy) {
      try {
        const body = req.body;
        this.logger.log('MercadoPago webhook body', body);
        
        if (body.type === 'payment' || body.topic === 'payment') {
          const paymentId = body.data ? body.data.id : body.id;
          this.logger.log(`Processing MercadoPago payment ${paymentId}`);
          // Aqui você deve buscar payment details com mercadopago.payment.findById(paymentId)
          // Por enquanto, marcamos como PAID para teste
        }
        return { received: true };
      } catch (err) {
        this.logger.error('MP webhook error', err);
        return { error: String(err) };
      }
    }

    return { ok: true };
  }

  // Processo de eventos Stripe (exemplo básico)
  private async processStripeEvent(event: any) {
    const type = event.type;
    this.logger.log(`Processing Stripe event: ${type}`);

    if (type === 'payment_intent.succeeded') {
      const intent = event.data.object;
      const providerPaymentId = intent.id;
      
      // encontrar payment pelo providerPaymentId
      const payment = await this.prisma.payment.findFirst({ where: { providerPaymentId } });
      if (payment) {
        await this.prisma.payment.update({
          where: { id: payment.id },
          data: { status: PaymentStatus.AUTHORIZED },
        });
        
        this.logger.log(`💳 Payment ${payment.id} autorizado via Stripe`);
        
        // Verificar se corrida já foi completada para auto-capturar
        const ride = await this.prisma.ride.findUnique({ where: { id: payment.rideId } });
        if (ride && ride.status === 'COMPLETED') {
          await this.capturePayment(payment.id.toString());
        }
      }
    } else if (type === 'payment_intent.payment_failed') {
      const intent = event.data.object;
      const providerPaymentId = intent.id;
      const payment = await this.prisma.payment.findFirst({ where: { providerPaymentId } });
      if (payment) {
        await this.prisma.payment.update({
          where: { id: payment.id },
          data: { status: 'FAILED' },
        });
        this.logger.log(`Payment ${payment.id} marked as FAILED`);
      }
    }
  }

  // Capturar pagamento (quando corrida é concluída) - Sistema de Escrow
  async capturePayment(paymentId: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: parseInt(paymentId) },
      include: {
        ride: {
          include: { driver: true, client: true }
        }
      }
    });

    if (!payment) {
      throw new NotFoundException('Pagamento não encontrado');
    }

    if (payment.status !== PaymentStatus.AUTHORIZED) {
      throw new BadRequestException('Pagamento não está autorizado para captura');
    }

    if (payment.ride.status !== 'COMPLETED') {
      throw new BadRequestException('Só é possível capturar pagamento de corrida completada');
    }

    try {
      // Capturar pagamento no gateway (liberar escrow)
      await this.capturePaymentInGateway(payment);

      // Atualizar status do pagamento
      const capturedPayment = await this.prisma.payment.update({
        where: { id: parseInt(paymentId) },
        data: {
          status: PaymentStatus.CAPTURED,
          capturedAt: new Date()
        },
        include: {
          ride: {
            include: {
              client: true,
              driver: true
            }
          }
        }
      });

      // Processar repasse automático para o motorista
      if (payment.ride.driver) {
        await this.processAutomaticPayout(capturedPayment);
      }

      this.logger.log(`💰 Pagamento capturado: ${paymentId} - Valor: R$ ${payment.amount} - Motorista receberá: R$ ${payment.driverAmount}`);

      return capturedPayment;
    } catch (error) {
      this.logger.error(`❌ Erro ao capturar pagamento ${paymentId}: ${error.message}`);
      throw new BadRequestException(`Erro ao capturar pagamento: ${error.message}`);
    }
  }

  // Capturar pagamento no gateway (liberar escrow)
  private async capturePaymentInGateway(payment: any) {
    this.logger.log(`🔓 Liberando escrow no gateway: ${payment.escrowId || payment.providerPaymentId}`);
    
    // Para MVP: simulação de captura
    // Em produção: integrar com Stripe/MercadoPago capture APIs
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ captured: true, captureId: `capture_${Date.now()}` });
      }, 1000);
    });
  }

  // Processar repasse automático
  private async processAutomaticPayout(payment: any) {
    const payout = await this.prisma.payout.create({
      data: {
        paymentId: payment.id,
        driverId: payment.ride.driverId,
        amount: payment.driverAmount,
        status: 'PENDING'
      }
    });

    this.logger.log(`🚛 Iniciando repasse automático: ${payout.id} - Motorista: ${payment.ride.driver.name} - Valor: R$ ${payment.driverAmount}`);

    // Processar repasse no gateway
    try {
      const payoutResult = await this.processPayoutInGateway(payout, payment.ride.driver) as any;
      
      await this.prisma.payout.update({
        where: { id: payout.id },
        data: {
          status: 'COMPLETED',
          providerPayoutId: payoutResult.payoutId,
          processedAt: new Date()
        }
      });

      this.logger.log(`✅ Repasse processado com sucesso: ${payout.id} - R$ ${payment.driverAmount} transferido para ${payment.ride.driver.name}`);
    } catch (error) {
      await this.prisma.payout.update({
        where: { id: payout.id },
        data: {
          status: 'FAILED',
          failureReason: error.message
        }
      });

      this.logger.error(`❌ Erro no repasse ${payout.id}: ${error.message}`);
      
      // Notificar admin sobre falha no repasse para intervenção manual
      await this.notifyPayoutFailure(payout, payment, error.message);
    }
  }

  // Processar repasse no gateway
  private async processPayoutInGateway(payout: any, driver: any) {
    this.logger.log(`💸 Processando repasse no gateway: ${payout.id} - Destino: ${driver.email}`);
    
    // Para MVP: simulação de transferência
    // Em produção: integrar com Stripe Connect/MercadoPago Split
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ 
          payoutId: `payout_${Date.now()}`, 
          status: 'completed',
          transferId: `transfer_${Date.now()}`
        });
      }, 2000);
    });
  }

  // Notificar falha no repasse
  private async notifyPayoutFailure(payout: any, payment: any, errorMessage: string) {
    this.logger.error(`🚨 REPASSE FALHOU - ID: ${payout.id} - Motorista: ${payment.ride.driver.name} - Valor: R$ ${payout.amount} - Erro: ${errorMessage}`);
    
    // Aqui você pode integrar com:
    // - Sistema de notificações
    // - Email para admin
    // - Slack/Discord webhook
    // - Dashboard de alertas
  }

  // Estornar pagamento
  async refundPayment(paymentId: string, amount: number, reason: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: parseInt(paymentId) },
      include: {
        ride: true,
        payouts: true
      }
    });

    if (!payment) {
      throw new NotFoundException('Pagamento não encontrado');
    }

    if (payment.status !== PaymentStatus.CAPTURED && payment.status !== PaymentStatus.AUTHORIZED) {
      throw new BadRequestException('Só é possível estornar pagamentos autorizados ou capturados');
    }

    if (amount > payment.amount) {
      throw new BadRequestException('Valor do estorno não pode ser maior que o valor do pagamento');
    }

    // Criar registro de estorno
    const refund = await this.prisma.refund.create({
      data: {
        paymentId: parseInt(paymentId),
        amount: amount,
        reason: reason,
        status: 'PENDING',
        provider: payment.provider
      }
    });

    this.logger.log(`🔄 Iniciando estorno: ${refund.id} - Valor: R$ ${amount} - Motivo: ${reason}`);

    try {
      // Processar estorno no gateway
      const refundResult = await this.processRefundInGateway(refund, payment) as any;
      
      // Atualizar refund
      const completedRefund = await this.prisma.refund.update({
        where: { id: refund.id },
        data: {
          status: 'COMPLETED',
          providerRefundId: refundResult.refundId,
          processedAt: new Date()
        }
      });

      // Se estorno total, atualizar status do pagamento
      if (amount === payment.amount) {
        await this.prisma.payment.update({
          where: { id: parseInt(paymentId) },
          data: {
            status: PaymentStatus.REFUNDED,
            refundedAt: new Date()
          }
        });
      }

      this.logger.log(`✅ Estorno processado: ${refund.id} - Valor: R$ ${amount}`);

      return completedRefund;
    } catch (error) {
      await this.prisma.refund.update({
        where: { id: refund.id },
        data: {
          status: 'FAILED'
        }
      });

      this.logger.error(`❌ Erro ao processar estorno ${refund.id}: ${error.message}`);
      throw new BadRequestException(`Erro ao processar estorno: ${error.message}`);
    }
  }

  // Processar estorno no gateway
  private async processRefundInGateway(refund: any, payment: any) {
    this.logger.log(`💰 Processando estorno no gateway: ${refund.id}`);
    
    // Para MVP: simulação de estorno
    // Em produção: integrar com Stripe/MercadoPago refund APIs
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ refundId: `refund_${Date.now()}`, status: 'completed' });
      }, 1500);
    });
  }

  // Buscar histórico de repasses do motorista
  async getDriverPayouts(driverId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [payouts, total] = await Promise.all([
      this.prisma.payout.findMany({
        where: { driverId: parseInt(driverId) },
        include: {
          payment: {
            include: {
              ride: {
                select: {
                  id: true,
                  origin: true,
                  destination: true,
                  createdAt: true,
                  status: true
                }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      this.prisma.payout.count({
        where: { driverId: parseInt(driverId) }
      })
    ]);

    // Calcular estatísticas
    const stats = await this.prisma.payout.aggregate({
      where: { 
        driverId: parseInt(driverId),
        status: 'COMPLETED'
      },
      _sum: { amount: true },
      _count: true
    });

    return {
      payouts,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      },
      stats: {
        totalEarnings: stats._sum.amount || 0,
        completedPayouts: stats._count || 0,
        averagePayout: stats._count ? (stats._sum.amount || 0) / stats._count : 0
      }
    };
  }

  // Simular confirmação de pagamento (para testes)
  async simulatePaymentConfirmation(paymentId: string) {
    const payment = await this.prisma.payment.findUnique({ where: { id: parseInt(paymentId) } });
    if (!payment) throw new BadRequestException('Pagamento não encontrado');

    await this.prisma.payment.update({
      where: { id: parseInt(paymentId) },
      data: { status: 'PAID' },
    });

    await this.capturePayment(paymentId);

    return { message: 'Pagamento confirmado com sucesso', paymentId };
  }

  // Cron job simples que poderia checar pagamentos pendentes e tentar reconciliar
  @Cron('*/5 * * * *') // a cada 5 minutos
  async reconcilePayments() {
    try {
      const pending = await this.prisma.payment.findMany({ 
        where: { status: 'PENDING' },
        take: 10 // limitar para não sobrecarregar
      });
      
      if (!pending.length) return;
      
      this.logger.log(`Reconciling ${pending.length} pending payments`);
      // lógica de reconciliação: consultar provider, atualizar status
      // para MVP, apenas logar
    } catch (err) {
      this.logger.error('Error reconciling payments', err);
    }
  }
}
