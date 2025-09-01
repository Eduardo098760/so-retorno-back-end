import { IsNotEmpty, IsString, IsNumber, IsOptional, IsEnum, Min } from 'class-validator';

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

export class CreatePaymentDto {
  @IsNotEmpty()
  @IsString()
  rideId: string;

  @IsNotEmpty()
  @IsEnum(PaymentMethod)
  method: PaymentMethod;

  @IsOptional()
  @IsString()
  provider?: string; // 'stripe', 'mercadopago', 'pagarme'

  @IsOptional()
  cardToken?: string; // token do cartão (para pagamentos com cartão)

  @IsOptional()
  pixKey?: string; // chave PIX (para pagamentos PIX)
}

export class AuthorizePaymentDto {
  @IsNotEmpty()
  @IsString()
  paymentId: string;

  @IsOptional()
  @IsString()
  providerPaymentId?: string;
}

export class CapturePaymentDto {
  @IsNotEmpty()
  @IsString()
  paymentId: string;
}

export class RefundPaymentDto {
  @IsNotEmpty()
  @IsString()
  paymentId: string;

  @IsNotEmpty()
  @IsNumber()
  @Min(0.01)
  amount: number;

  @IsNotEmpty()
  @IsString()
  reason: string;
}

export class ProcessPayoutDto {
  @IsNotEmpty()
  @IsString()
  paymentId: string;

  @IsNotEmpty()
  @IsString()
  driverId: string;

  @IsNotEmpty()
  @IsNumber()
  @Min(0.01)
  amount: number;
}
