import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Patch, 
  Param, 
  Delete, 
  Query,
  UseGuards,
  ParseIntPipe
} from '@nestjs/common';
import { RetornosService } from './retornos.service';
import { CreateRetornoDto, UpdateRetornoDto, CreateReservaDto, CalcularPrecoDto } from './dto/retorno.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { GetUser } from '../auth/get-user.decorator';
import { PermissionsGuard } from '../permissions/permissions.guard';
import { RequirePermissions } from '../permissions/require-permissions.decorator';
import { Permission } from '../permissions/permissions';

@Controller('retornos')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class RetornosController {
  constructor(private readonly retornosService: RetornosService) {}

  // =====================================
  // GESTÃO DE RETORNOS PLANEJADOS
  // =====================================

  @Post()
  @RequirePermissions(Permission.CREATE_RETORNO)
  create(
    @Body() createRetornoDto: CreateRetornoDto,
    @GetUser() user: any
  ) {
    return this.retornosService.create(createRetornoDto, user.empresaId);
  }

  @Get()
  @RequirePermissions(Permission.READ_RETORNO)
  findAll(
    @GetUser() user: any,
    @Query('status') status?: string,
    @Query('categoriaId') categoriaId?: string,
    @Query('dataInicio') dataInicio?: string,
    @Query('dataFim') dataFim?: string
  ) {
    const filters = {
      status,
      categoriaId: categoriaId ? parseInt(categoriaId) : undefined,
      dataInicio,
      dataFim
    };

    // SUPER_ADMIN vê todos, outros veem apenas da empresa
    const empresaId = user.role === 'SUPER_ADMIN' ? undefined : user.empresaId;
    
    return this.retornosService.findAll(empresaId, filters);
  }

  @Get(':id')
  @RequirePermissions(Permission.READ_RETORNO)
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @GetUser() user: any
  ) {
    const empresaId = user.role === 'SUPER_ADMIN' ? undefined : user.empresaId;
    return this.retornosService.findOne(id, empresaId);
  }

  @Patch(':id')
  @RequirePermissions(Permission.UPDATE_RETORNO)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateRetornoDto: UpdateRetornoDto,
    @GetUser() user: any
  ) {
    const empresaId = user.role === 'SUPER_ADMIN' ? undefined : user.empresaId;
    return this.retornosService.update(id, updateRetornoDto, empresaId);
  }

  @Delete(':id')
  @RequirePermissions(Permission.DELETE_RETORNO)
  remove(
    @Param('id', ParseIntPipe) id: number,
    @GetUser() user: any
  ) {
    const empresaId = user.role === 'SUPER_ADMIN' ? undefined : user.empresaId;
    return this.retornosService.remove(id, empresaId);
  }

  // =====================================
  // GESTÃO DE RESERVAS
  // =====================================

  @Post('reservas')
  @RequirePermissions(Permission.CREATE_RESERVA)
  createReserva(
    @Body() createReservaDto: CreateReservaDto,
    @GetUser() user: any
  ) {
    return this.retornosService.createReserva(createReservaDto, user.empresaId);
  }

  @Get('reservas')
  @RequirePermissions(Permission.READ_RESERVA)
  findReservas(
    @GetUser() user: any,
    @Query('retornoId') retornoId?: string
  ) {
    const empresaId = user.role === 'SUPER_ADMIN' ? undefined : user.empresaId;
    const retornoIdNum = retornoId ? parseInt(retornoId) : undefined;
    
    return this.retornosService.findReservas(retornoIdNum, empresaId);
  }

  @Patch('reservas/:id/status')
  @RequirePermissions(Permission.UPDATE_RESERVA)
  updateReservaStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body('status') status: string,
    @GetUser() user: any
  ) {
    const empresaId = user.role === 'SUPER_ADMIN' ? undefined : user.empresaId;
    return this.retornosService.updateReserva(id, status, empresaId);
  }

  // =====================================
  // CÁLCULO DE PREÇOS
  // =====================================

  @Post('calcular-preco')
  @RequirePermissions(Permission.READ_RETORNO)
  calcularPreco(@Body() calcularPrecoDto: CalcularPrecoDto) {
    return this.retornosService.calcularPreco(calcularPrecoDto);
  }

  // =====================================
  // ESTATÍSTICAS E RELATÓRIOS
  // =====================================

  @Get('estatisticas')
  @RequirePermissions(Permission.VIEW_REPORTS)
  getEstatisticas(@GetUser() user: any) {
    const empresaId = user.role === 'SUPER_ADMIN' ? undefined : user.empresaId;
    return this.retornosService.getEstatisticas(empresaId);
  }

  // =====================================
  // AÇÕES ESPECIAIS
  // =====================================

  @Post(':id/publicar-whatsapp')
  @RequirePermissions(Permission.READ_RETORNO)
  async publicarNoWhatsApp(
    @Param('id', ParseIntPipe) id: number,
    @GetUser() user: any
  ) {
    const empresaId = user.role === 'SUPER_ADMIN' ? undefined : user.empresaId;
    const retorno = await this.retornosService.findOne(id, empresaId);
    
    // TODO: Implementar integração WhatsApp
    // await this.whatsappService.enviarMensagemRetorno(retorno);
    
    // Por enquanto, apenas marcar como publicado
    await this.retornosService.update(id, { 
      publicadoWhatsApp: true,
      status: 'publicado' 
    }, empresaId);

    return {
      message: 'Retorno publicado no WhatsApp com sucesso!',
      retorno: {
        id: retorno.id,
        origem: retorno.origem,
        destino: retorno.destino,
        dataHoraSaida: retorno.dataHoraSaida,
        vagasDisponiveis: retorno.vagasDisponiveis
      }
    };
  }
}

// =====================================
// CONTROLLER PÚBLICO (SEM AUTENTICAÇÃO)
// =====================================

@Controller('retornos-publicos')
export class RetornosPublicosController {
  constructor(private readonly retornosService: RetornosService) {}

  @Get()
  findRetornosPublicos(
    @Query('categoriaId') categoriaId?: string,
    @Query('origem') origem?: string,
    @Query('destino') destino?: string
  ) {
    const filters = {
      status: 'publicado',
      categoriaId: categoriaId ? parseInt(categoriaId) : undefined,
      origem,
      destino
    };

    return this.retornosService.findAll(undefined, filters);
  }

  @Get(':id')
  findRetornoPublico(@Param('id', ParseIntPipe) id: number) {
    return this.retornosService.findOne(id);
  }

  @Post('calcular-preco')
  calcularPrecoPublico(@Body() calcularPrecoDto: CalcularPrecoDto) {
    return this.retornosService.calcularPreco(calcularPrecoDto);
  }

  @Post(':id/whatsapp')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions(Permission.PUBLISH_RETORNO_WHATSAPP)
  async publishToWhatsApp(
    @Param('id') id: string,
    @GetUser() user: any
  ) {
    const empresaId = user.role === 'SUPER_ADMIN' ? undefined : user.empresaId;
    const success = await this.retornosService.republishToWhatsApp(parseInt(id), empresaId);
    
    return {
      success,
      message: success ? 'Retorno publicado no WhatsApp com sucesso' : 'Falha ao publicar no WhatsApp'
    };
  }
}
