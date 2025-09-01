import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Patch, 
  Param, 
  Delete, 
  UseGuards,
  ParseIntPipe,
  Query,
  Request
} from '@nestjs/common';
import { AuthMultiTenantService } from './auth-multitenant.service';
import { CreateUserWithRoleDto, UpdateUserRoleDto } from './dto/user-roles.dto';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RolesGuard } from './roles.guard';
import { Roles, UserRole } from './roles.decorator';

interface RequestWithUser extends Request {
  user: {
    userId: number;
    userRole: string;
    empresaId?: number;
  };
}

@Controller('auth-admin')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AuthAdminController {
  constructor(private readonly authService: AuthMultiTenantService) {}

  @Get('users')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN_EMPRESA)
  findAllUsers(
    @Request() req: RequestWithUser,
    @Query('empresaId', ParseIntPipe) empresaId?: number
  ) {
    return this.authService.findAllUsers(req.user, empresaId);
  }

  @Get('users/:id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN_EMPRESA)
  findUserById(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: RequestWithUser
  ) {
    return this.authService.findUserById(id, req.user);
  }

  @Post('users')
  @Roles(UserRole.SUPER_ADMIN)
  createUserWithRole(
    @Body() createUserDto: CreateUserWithRoleDto,
    @Request() req: RequestWithUser
  ) {
    return this.authService.createUserWithRole(createUserDto, req.user);
  }

  @Patch('users/:id/role')
  @Roles(UserRole.SUPER_ADMIN)
  updateUserRole(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDto: UpdateUserRoleDto,
    @Request() req: RequestWithUser
  ) {
    return this.authService.updateUserRole(id, updateDto, req.user);
  }

  @Delete('users/:id')
  @Roles(UserRole.SUPER_ADMIN)
  removeUser(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: RequestWithUser
  ) {
    return this.authService.removeUser(id, req.user);
  }
}
