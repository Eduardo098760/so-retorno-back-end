import { IsNotEmpty, IsString, IsOptional, IsNumber, IsBoolean, IsIn } from 'class-validator';

export class CreateFrotaDto {
  @IsNotEmpty()
  @IsNumber()
  empresaId: number;

  @IsNotEmpty()
  @IsString()
  @IsIn(['leve', 'pesado', 'plataforma', 'munck'])
  tipoGuincho: string;

  @IsNotEmpty()
  @IsString()
  @IsIn(['carro', 'moto', 'caminhao', 'van'])
  veiculoTipo: string;

  @IsNotEmpty()
  @IsString()
  placa: string;

  @IsOptional()
  @IsBoolean()
  licencaValida?: boolean;

  @IsOptional()
  @IsString()
  @IsIn(['disponivel', 'ocupado', 'manutencao', 'inativo'])
  status?: string;
}

export class UpdateFrotaDto {
  @IsOptional()
  @IsNumber()
  empresaId?: number;

  @IsOptional()
  @IsString()
  @IsIn(['leve', 'pesado', 'plataforma', 'munck'])
  tipoGuincho?: string;

  @IsOptional()
  @IsString()
  @IsIn(['carro', 'moto', 'caminhao', 'van'])
  veiculoTipo?: string;

  @IsOptional()
  @IsString()
  placa?: string;

  @IsOptional()
  @IsBoolean()
  licencaValida?: boolean;

  @IsOptional()
  @IsString()
  @IsIn(['disponivel', 'ocupado', 'manutencao', 'inativo'])
  status?: string;
}
