import { IsInt, IsString, IsOptional, Min, Max } from 'class-validator';

export class CreateRatingDto {
  @IsInt()
  rideId: number;

  @IsInt()
  toUserId: number;

  @IsInt()
  @Min(1)
  @Max(5)
  score: number; // 1 a 5 estrelas

  @IsOptional()
  @IsString()
  comment?: string;
}
