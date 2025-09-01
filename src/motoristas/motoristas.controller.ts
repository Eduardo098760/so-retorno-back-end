import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { MotoristasService } from './motoristas.service';
import { CreateMotoristaDto, UpdateMotoristaDto } from './dto/create-motorista.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('motoristas')
@UseGuards(JwtAuthGuard)
export class MotoristasController {
  constructor(private readonly motoristasService: MotoristasService) {}

  // Listar todos os motoristas
  @Get()
  findAll() {
    return this.motoristasService.findAll();
  }

  // Buscar motoristas disponíveis por tipo
  @Get('available')
  findAvailableByType(
    @Query('tipoGuincho') tipoGuincho: string,
    @Query('veiculoTipo') veiculoTipo: string,
  ) {
    return this.motoristasService.findAvailableByType(tipoGuincho, veiculoTipo);
  }

  // Buscar motoristas online
  @Get('online')
  findOnline() {
    return this.motoristasService.findOnline();
  }

  // Buscar motorista por ID
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.motoristasService.findOne(+id);
  }

  // Estatísticas do motorista
  @Get(':id/stats')
  getStats(@Param('id') id: string) {
    return this.motoristasService.getStats(+id);
  }

  // Criar novo motorista
  @Post()
  create(@Body() createMotoristaDto: CreateMotoristaDto) {
    return this.motoristasService.create(createMotoristaDto);
  }

  // Atualizar motorista
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateMotoristaDto: UpdateMotoristaDto) {
    return this.motoristasService.update(+id, updateMotoristaDto);
  }

  // Alterar status do motorista
  @Patch(':id/status')
  toggleStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.motoristasService.toggleStatus(+id, status);
  }

  // Alterar status online do motorista
  @Patch(':id/online')
  toggleOnline(@Param('id') id: string, @Body('online') online: boolean) {
    return this.motoristasService.toggleOnline(+id, online);
  }

  // Deletar motorista
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.motoristasService.remove(+id);
  }
}
