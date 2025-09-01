import { IsString, IsNumber, IsOptional, IsBoolean, Min, IsIn } from 'class-validator';

export class QuotationRequestDto {
  @IsString()
  @IsIn(['leve', 'pesado', 'plataforma', 'munck'])
  categoriaGuincho: string;

  @IsString()
  @IsIn(['carro', 'moto', 'caminhao', 'van'])
  tipoVeiculo: string;

  @IsNumber()
  origemLat: number;

  @IsNumber()
  origemLng: number;

  @IsNumber()
  destinoLat: number;

  @IsNumber()
  destinoLng: number;

  @IsOptional()
  @IsBoolean()
  emRota?: boolean;
}

export class CreatePricingRuleDto {
  @IsString()
  @IsIn(['leve', 'pesado', 'plataforma', 'munck'])
  categoriaGuincho: string;

  @IsString()
  @IsIn(['carro', 'moto', 'caminhao', 'van'])
  tipoVeiculo: string;

  @IsNumber()
  @Min(0)
  valorSaida: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  kmInclusoSaida?: number;

  @IsNumber()
  @Min(0)
  valorKm: number;
}

export class UpdatePricingRuleDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  valorSaida?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  kmInclusoSaida?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  valorKm?: number;
}
