import { IsArray, IsBoolean, IsOptional, IsString, IsIn } from 'class-validator';
import { TOW_TYPES, TowType } from '../../types';

export class CreateDriverProfileDto {
  @IsOptional()
  @IsString()
  vehicle?: string; // ex: "Caminhão Plataforma Ford Cargo"

  @IsOptional()
  @IsString()
  license?: string; // CNH categoria

  @IsArray()
  @IsString({ each: true })
  @IsIn(Object.values(TOW_TYPES), { each: true })
  towTypes: TowType[];

  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;
}

export class UpdateDriverProfileDto {
  @IsOptional()
  @IsString()
  vehicle?: string;

  @IsOptional()
  @IsString()
  license?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @IsIn(Object.values(TOW_TYPES), { each: true })
  towTypes?: TowType[];

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
