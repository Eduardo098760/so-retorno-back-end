import { IsNumber, IsString, IsOptional, IsIn } from 'class-validator';

export class CreatePaymentDto {
  @IsNumber()
  rideId: number;

  @IsNumber()
  amount: number;

  @IsString()
  @IsIn(['CARD', 'PIX', 'BOLETO'])
  method: 'CARD' | 'PIX' | 'BOLETO';

  @IsOptional()
  @IsString()
  currency?: string; // ex: "BRL"
}
