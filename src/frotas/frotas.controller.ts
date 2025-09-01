import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { FrotasService } from './frotas.service';
import { CreateFrotaDto, UpdateFrotaDto } from './dto/create-frota.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('frotas')
@UseGuards(JwtAuthGuard)
export class FrotasController {
  constructor(private readonly frotasService: FrotasService) {}

  // Listar todas as frotas (opcional: filtrar por empresa)
  @Get()
  findAll(@Query('empresaId') empresaId?: string) {
    const empresaIdNumber = empresaId ? parseInt(empresaId) : undefined;
    return this.frotasService.findAll(empresaIdNumber);
  }

  // Buscar frotas disponíveis por tipo
  @Get('available')
  findAvailableByType(
    @Query('tipoGuincho') tipoGuincho: string,
    @Query('veiculoTipo') veiculoTipo: string,
  ) {
    return this.frotasService.findAvailableByType(tipoGuincho, veiculoTipo);
  }

  // Buscar frota por ID
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.frotasService.findOne(+id);
  }

  // Estatísticas da frota
  @Get(':id/stats')
  getStats(@Param('id') id: string) {
    return this.frotasService.getStats(+id);
  }

  // Criar nova frota
  @Post()
  create(@Body() createFrotaDto: CreateFrotaDto) {
    return this.frotasService.create(createFrotaDto);
  }

  // Atualizar frota
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateFrotaDto: UpdateFrotaDto) {
    return this.frotasService.update(+id, updateFrotaDto);
  }

  // Alterar status da frota
  @Patch(':id/status')
  toggleStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.frotasService.toggleStatus(+id, status);
  }

  // Deletar frota
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.frotasService.remove(+id);
  }
}
