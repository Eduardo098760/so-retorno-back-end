import { IsString, IsEmail, IsOptional, IsBoolean, IsIn } from 'class-validator';

export class CreateClientDto {
  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  cpf?: string;

  @IsOptional()
  @IsString()
  password?: string;
}

export class UpdateClientDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  cpf?: string;
}

export class UpdateClientStatusDto {
  @IsBoolean()
  isActive: boolean;
}

export class UpdateRideStatusDto {
  @IsString()
  @IsIn(['REQUESTED', 'DISPATCHING', 'ACCEPTED', 'ENROUTE', 'ARRIVED', 'LOADING', 'IN_TRANSIT', 'DELIVERED', 'COMPLETED', 'CANCELLED'])
  status: string;

  @IsOptional()
  @IsString()
  reason?: string;

  @IsOptional()
  location?: {
    originLat?: number;
    originLng?: number;
    destinationLat?: number;
    destinationLng?: number;
  };
}

export class CancelRideDto {
  @IsString()
  reason: string;
}
