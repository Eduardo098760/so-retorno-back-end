import { IsEmail, IsString, IsOptional, IsEnum, IsInt } from 'class-validator';
import { UserRole } from '../../auth/roles.decorator';

export class CreateUserWithRoleDto {
  @IsEmail()
  email: string;

  @IsString()
  password: string;

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsString()
  role: string; // CLIENTE ou MOTORISTA

  @IsEnum(UserRole)
  userRole: UserRole; // SUPER_ADMIN, ADMIN_EMPRESA, USUARIO_COMUM

  @IsOptional()
  @IsInt()
  empresaId?: number;
}

export class UpdateUserRoleDto {
  @IsOptional()
  @IsEnum(UserRole)
  userRole?: UserRole;

  @IsOptional()
  @IsInt()
  empresaId?: number;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  phone?: string;
}
