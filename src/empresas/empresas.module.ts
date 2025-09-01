import { Module } from '@nestjs/common';
import { EmpresasService } from './empresas.service';
import { EmpresasServiceMultiTenant } from './empresas-multitenant.service';
import { EmpresasController } from './empresas.controller';
import { EmpresasMultiTenantController } from './empresas-multitenant.controller';
import { PrismaService } from '../prisma.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [
    EmpresasController, 
    EmpresasMultiTenantController
  ],
  providers: [
    EmpresasService, 
    EmpresasServiceMultiTenant,
    PrismaService
  ],
  exports: [
    EmpresasService, 
    EmpresasServiceMultiTenant
  ],
})
export class EmpresasModule {}
