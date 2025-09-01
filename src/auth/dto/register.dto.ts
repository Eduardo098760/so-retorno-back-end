import { IsEmail, IsNotEmpty, IsString, MinLength, IsIn } from 'class-validator';

export class RegisterDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @MinLength(6)
  password: string;

  @IsNotEmpty()
  @IsIn(['CLIENT', 'DRIVER', 'ADMIN'])
  role: 'CLIENT' | 'DRIVER' | 'ADMIN';
}
