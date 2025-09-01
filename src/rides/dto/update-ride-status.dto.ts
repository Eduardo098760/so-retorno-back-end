import { IsEnum } from 'class-validator';

export enum RideStatus {
  REQUESTED = 'REQUESTED',
  ACCEPTED = 'ACCEPTED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export class UpdateRideStatusDto {
  @IsEnum(RideStatus)
  status: RideStatus;
}
