import { Module } from '@nestjs/common';
import { ScheduleService } from './schedule.service';
import { PrismaService } from '../prisma.service';

@Module({
  providers: [ScheduleService, PrismaService],
  exports: [ScheduleService],
})
export class ScheduleModule {}
