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
  Request
} from '@nestjs/common';
import { EmpresasServiceMultiTenant } from './empresas-multitenant.service';
import { CreateEmpresaDto, UpdateEmpresaDto } from './dto/create-empresa.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles, UserRole } from '../auth/roles.decorator';

interface RequestWithUser extends Request {
  user: {
    userId: number;
    userRole: string;
    empresaId?: number;
  };
}

@Controller('empresas-mt')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EmpresasMultiTenantController {
  constructor(private readonly empresasService: EmpresasServiceMultiTenant) {}

  @Get()
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN_EMPRESA)
  findAll(@Request() req: RequestWithUser) {
    return this.empresasService.findAll(req.user);
  }

  @Get(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN_EMPRESA)
  findOne(@Param('id', ParseIntPipe) id: number, @Request() req: RequestWithUser) {
    return this.empresasService.findOne(id, req.user);
  }

  @Post()
  @Roles(UserRole.SUPER_ADMIN)
  create(@Body() createEmpresaDto: CreateEmpresaDto, @Request() req: RequestWithUser) {
    return this.empresasService.create(createEmpresaDto, req.user);
  }

  @Patch(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN_EMPRESA)
  update(
    @Param('id', ParseIntPipe) id: number, 
    @Body() updateEmpresaDto: UpdateEmpresaDto,
    @Request() req: RequestWithUser
  ) {
    return this.empresasService.update(id, updateEmpresaDto, req.user);
  }

  @Delete(':id')
  @Roles(UserRole.SUPER_ADMIN)
  remove(@Param('id', ParseIntPipe) id: number, @Request() req: RequestWithUser) {
    return this.empresasService.remove(id, req.user);
  }

  @Patch(':id/status')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN_EMPRESA)
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body('status') status: string,
    @Request() req: RequestWithUser
  ) {
    return this.empresasService.updateStatus(id, status, req.user);
  }

  @Get(':id/stats')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN_EMPRESA)
  getStats(@Param('id', ParseIntPipe) id: number, @Request() req: RequestWithUser) {
    return this.empresasService.getStats(id, req.user);
  }
}
