import { Module } from '@nestjs/common';
import { FrotasService } from './frotas.service';
import { FrotasController } from './frotas.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [FrotasController],
  providers: [FrotasService, PrismaService],
  exports: [FrotasService],
})
export class FrotasModule {}
