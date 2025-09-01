import { IsNotEmpty, IsString, IsOptional, IsBoolean, IsIn } from 'class-validator';

export class CreateMotoristaDto {
  @IsNotEmpty()
  @IsString()
  nome: string;

  @IsNotEmpty()
  @IsString()
  documento: string;

  @IsNotEmpty()
  @IsString()
  @IsIn(['leve', 'pesado', 'plataforma', 'munck'])
  tipoGuincho: string;

  @IsNotEmpty()
  @IsString()
  @IsIn(['carro', 'moto', 'caminhao', 'van'])
  veiculoTipo: string;

  @IsOptional()
  @IsString()
  contaBancaria?: string;

  @IsOptional()
  @IsBoolean()
  online?: boolean;

  @IsOptional()
  @IsString()
  @IsIn(['ativo', 'inativo', 'suspenso'])
  status?: string;
}

export class UpdateMotoristaDto {
  @IsOptional()
  @IsString()
  nome?: string;

  @IsOptional()
  @IsString()
  documento?: string;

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
  contaBancaria?: string;

  @IsOptional()
  @IsBoolean()
  online?: boolean;

  @IsOptional()
  @IsString()
  @IsIn(['ativo', 'inativo', 'suspenso'])
  status?: string;
}
