import { Module } from '@nestjs/common';
import { RetornosController } from './retornos.controller';
import { RetornosService } from './retornos.service';
import { PrismaService } from '../prisma.service';
import { WhatsAppModule } from '../whatsapp/whatsapp.module';

@Module({
  imports: [WhatsAppModule],
  controllers: [RetornosController],
  providers: [RetornosService, PrismaService],
  exports: [RetornosService],
})
export class RetornosModule {}
