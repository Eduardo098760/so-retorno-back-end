import { IsNotEmpty, IsString, IsOptional, IsIn, IsNumber, Min, IsDateString } from 'class-validator';
import { VEHICLE_TYPES, TOW_TYPES, VehicleType, TowType } from '../../types';

export class CreateRideDto {
  @IsNotEmpty()
  @IsString()
  origin: string;

  @IsNotEmpty()
  @IsString()
  destination: string;

  @IsOptional()
  @IsNumber()
  originLat?: number;

  @IsOptional()
  @IsNumber()
  originLng?: number;

  @IsOptional()
  @IsNumber()
  destLat?: number;

  @IsOptional()
  @IsNumber()
  destLng?: number;

  @IsString()
  @IsIn(Object.values(VEHICLE_TYPES))
  vehicleType: VehicleType;

  @IsString()
  @IsIn(Object.values(TOW_TYPES))
  towType: TowType;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  estimatedPrice?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  distanciaKm?: number;

  @IsOptional()
  emRota?: boolean; // true = motorista já em rota, false = saindo da base

  @IsOptional()
  @IsNumber()
  driverId?: number; // ID do motorista individual

  @IsOptional()
  @IsNumber()
  frotaId?: number; // ID da frota da empresa

  @IsOptional()
  @IsDateString()
  scheduledAt?: string; // ISO string para agendamento
}
