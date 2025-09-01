import { Module } from '@nestjs/common';
import { MotoristasService } from './motoristas.service';
import { MotoristasController } from './motoristas.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [MotoristasController],
  providers: [MotoristasService, PrismaService],
  exports: [MotoristasService],
})
export class MotoristasModule {}
