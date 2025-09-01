import { Body, Controller, Get, Param, Post, UseGuards, Request } from '@nestjs/common';
import { RatingsService } from './ratings.service';
import { CreateRatingDto } from './dto/create-rating.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('ratings')
@UseGuards(JwtAuthGuard)
export class RatingsController {
  constructor(private readonly ratingsService: RatingsService) {}

  // Criar avaliação
  @Post()
  async create(@Body() dto: CreateRatingDto, @Request() req) {
    return this.ratingsService.createRating(dto, req.user.userId);
  }

  // Ver todas avaliações recebidas por um usuário
  @Get('user/:userId')
  async getUserRatings(@Param('userId') userId: string) {
    return this.ratingsService.getUserRatings(userId);
  }

  // Ver avaliações de uma corrida específica
  @Get('ride/:rideId')
  async getRideRatings(@Param('rideId') rideId: string, @Request() req) {
    return this.ratingsService.getRideRatings(rideId, req.user.userId);
  }

  // Ver minhas avaliações dadas
  @Get('my-given')
  async getMyGivenRatings(@Request() req) {
    return this.ratingsService.getMyGivenRatings(req.user.userId);
  }

  // Ver estatísticas completas de um usuário
  @Get('stats/:userId')
  async getUserStats(@Param('userId') userId: string) {
    return this.ratingsService.getUserStats(userId);
  }

  // Verificar se posso avaliar
  @Get('can-rate/:rideId/:toUserId')
  async canRate(@Param('rideId') rideId: string, @Param('toUserId') toUserId: string, @Request() req) {
    return this.ratingsService.canRate(rideId, req.user.userId, toUserId);
  }

  // Ver meu perfil com estatísticas
  @Get('my-stats')
  async getMyStats(@Request() req) {
    return this.ratingsService.getUserStats(req.user.userId);
  }
}
