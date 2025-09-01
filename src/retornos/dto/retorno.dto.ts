import { IsString, IsNumber, IsDateString, IsOptional, IsBoolean, Min } from 'class-validator';

export class CreateRetornoDto {
  @IsNumber()
  categoriaId: number;

  @IsString()
  origem: string;

  @IsString()
  destino: string;

  @IsOptional()
  @IsString()
  origemLatLng?: string;

  @IsOptional()
  @IsString()
  destinoLatLng?: string;

  @IsOptional()
  @IsNumber()
  distanciaKm?: number;

  @IsDateString()
  dataHoraSaida: string;

  @IsNumber()
  @Min(1)
  vagasDisponiveis: number;

  @IsOptional()
  @IsNumber()
  valorKm?: number;

  @IsOptional()
  @IsString()
  observacoes?: string;

  @IsOptional()
  @IsBoolean()
  publicarWhatsApp?: boolean;
}

export class UpdateRetornoDto {
  @IsOptional()
  @IsNumber()
  categoriaId?: number;

  @IsOptional()
  @IsString()
  origem?: string;

  @IsOptional()
  @IsString()
  destino?: string;

  @IsOptional()
  @IsString()
  origemLatLng?: string;

  @IsOptional()
  @IsString()
  destinoLatLng?: string;

  @IsOptional()
  @IsNumber()
  distanciaKm?: number;

  @IsOptional()
  @IsDateString()
  dataHoraSaida?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  vagasDisponiveis?: number;

  @IsOptional()
  @IsNumber()
  valorKm?: number;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsBoolean()
  publicadoWhatsApp?: boolean;

  @IsOptional()
  @IsString()
  observacoes?: string;
}

export class CreateReservaDto {
  @IsNumber()
  retornoId: number;

  @IsOptional()
  @IsString()
  origemCliente?: string;

  @IsOptional()
  @IsString()
  destinoCliente?: string;

  @IsOptional()
  @IsString()
  origemClienteLatLng?: string;

  @IsOptional()
  @IsString()
  destinoClienteLatLng?: string;

  @IsOptional()
  @IsNumber()
  distanciaTrechoKm?: number;

  @IsOptional()
  @IsNumber()
  valorKmTrecho?: number;

  @IsOptional()
  @IsString()
  observacoes?: string;
}

export class CalcularPrecoDto {
  @IsNumber()
  categoriaId: number;

  @IsString()
  origem: string;

  @IsString()
  destino: string;

  @IsOptional()
  @IsNumber()
  distanciaKm?: number;
}
