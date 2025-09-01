import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { EmpresasService } from './empresas.service';
import { CreateEmpresaDto, UpdateEmpresaDto } from './dto/create-empresa.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('empresas')
@UseGuards(JwtAuthGuard)
export class EmpresasController {
  constructor(private readonly empresasService: EmpresasService) {}

  // Listar todas as empresas
  @Get()
  findAll() {
    return this.empresasService.findAll();
  }

  // Buscar empresa por ID
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.empresasService.findOne(+id);
  }

  // Criar nova empresa
  @Post()
  create(@Body() createEmpresaDto: CreateEmpresaDto) {
    return this.empresasService.create(createEmpresaDto);
  }

  // Atualizar empresa
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateEmpresaDto: UpdateEmpresaDto) {
    return this.empresasService.update(+id, updateEmpresaDto);
  }

  // Deletar empresa
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.empresasService.remove(+id);
  }

  // Alterar status da empresa
  @Patch(':id/status')
  toggleStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.empresasService.toggleStatus(+id, status);
  }

  // Estatísticas da empresa
  @Get(':id/stats')
  getStats(@Param('id') id: string) {
    return this.empresasService.getStats(+id);
  }
}
