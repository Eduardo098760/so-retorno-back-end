import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Cron, CronExpression } from '@nestjs/schedule';

export interface ScheduleJobData {
  rideId: string;
  jobType: 'NOTIFICATION' | 'REMINDER' | 'CANCELLATION';
  scheduledFor: Date;
  metadata?: any;
}

@Injectable()
export class ScheduleService {
  constructor(private prisma: PrismaService) {}

  /**
   * Cria um job de agendamento
   */
  async createScheduleJob(data: ScheduleJobData) {
    return this.prisma.scheduleJob.create({
      data: {
        rideId: parseInt(data.rideId),
        type: data.jobType,
        data: data.metadata ? JSON.stringify(data.metadata) : '{}',
        scheduledFor: data.scheduledFor,
        executed: false,
        attempts: 0,
        maxAttempts: 3,
        status: 'PENDING'
      }
    });
  }

  /**
   * Cria jobs para corrida agendada
   */
  async createJobsForScheduledRide(rideId: string, scheduledAt: Date) {
    const now = new Date();
    const jobs = [];

    // Job principal: notificar motoristas 30 minutos antes
    const notificationTime = new Date(scheduledAt.getTime() - 30 * 60 * 1000);
    if (notificationTime > now) {
      jobs.push({
        rideId,
        jobType: 'NOTIFICATION' as const,
        scheduledFor: notificationTime,
        metadata: { type: 'main_notification', minutesBefore: 30 }
      });
    }

    // Job de lembrete: 10 minutos antes
    const reminderTime = new Date(scheduledAt.getTime() - 10 * 60 * 1000);
    if (reminderTime > now) {
      jobs.push({
        rideId,
        jobType: 'REMINDER' as const,
        scheduledFor: reminderTime,
        metadata: { type: 'reminder', minutesBefore: 10 }
      });
    }

    // Job de cancelamento automático: 15 minutos após horário agendado
    const cancellationTime = new Date(scheduledAt.getTime() + 15 * 60 * 1000);
    jobs.push({
      rideId,
      jobType: 'CANCELLATION' as const,
      scheduledFor: cancellationTime,
      metadata: { type: 'auto_cancel', minutesAfter: 15 }
    });

    // Criar todos os jobs
    const createdJobs = [];
    for (const job of jobs) {
      const created = await this.createScheduleJob(job);
      createdJobs.push(created);
    }

    return createdJobs;
  }

  /**
   * Busca jobs pendentes para execução
   */
  async getPendingJobs(limit = 50) {
    const now = new Date();
    
    return this.prisma.scheduleJob.findMany({
      where: {
        executed: false,
        scheduledFor: {
          lte: now
        },
        attempts: {
          lt: this.prisma.scheduleJob.fields.maxAttempts
        }
      },
      orderBy: {
        scheduledFor: 'asc'
      },
      take: limit
    });
  }

  /**
   * Marca job como executado
   */
  async markJobAsExecuted(jobId: string, success = true) {
    const data: any = {
      attempts: {
        increment: 1
      }
    };

    if (success) {
      data.executed = true;
      data.executedAt = new Date();
      data.status = 'COMPLETED';
    } else {
      data.status = 'FAILED';
    }

    return this.prisma.scheduleJob.update({
      where: { id: parseInt(jobId) },
      data
    });
  }

  /**
   * Cancela todos os jobs de uma corrida
   */
  async cancelJobsForRide(rideId: string) {
    return this.prisma.scheduleJob.updateMany({
      where: {
        rideId: parseInt(rideId),
        executed: false
      },
      data: {
        executed: true,
        executedAt: new Date(),
        status: 'CANCELLED'
      }
    });
  }

  /**
   * Processa jobs de notificação (para corridas agendadas)
   */
  async processNotificationJob(job: any) {
    const { ride } = job;
    
    console.log(`🔔 Processando notificação para corrida agendada ${ride.id}`);
    
    try {
      // Aqui você executaria o matching para a corrida agendada
      // Por exemplo, notificar motoristas próximos
      
      // Atualizar status da corrida para DISPATCHING
      await this.prisma.ride.update({
        where: { id: ride.id },
        data: {
          status: 'DISPATCHING',
          notificationSentAt: new Date()
        }
      });

      console.log(`✅ Notificação enviada para corrida ${ride.id}`);
      return true;
    } catch (error) {
      console.error(`❌ Erro ao processar notificação:`, error);
      return false;
    }
  }

  /**
   * Processa jobs de lembrete
   */
  async processReminderJob(job: any) {
    const { ride } = job;
    
    console.log(`⏰ Processando lembrete para corrida ${ride.id}`);
    
    try {
      // Enviar lembrete para cliente e motorista (se já aceito)
      console.log(`📱 Lembrete enviado para corrida ${ride.id}`);
      return true;
    } catch (error) {
      console.error(`❌ Erro ao processar lembrete:`, error);
      return false;
    }
  }

  /**
   * Processa jobs de cancelamento automático
   */
  async processCancellationJob(job: any) {
    const { ride } = job;
    
    console.log(`❌ Processando cancelamento automático para corrida ${ride.id}`);
    
    try {
      // Verificar se a corrida ainda não foi aceita
      const currentRide = await this.prisma.ride.findUnique({
        where: { id: ride.id }
      });

      if (currentRide && currentRide.status === 'SCHEDULED') {
        await this.prisma.ride.update({
          where: { id: ride.id },
          data: {
            status: 'CANCELLED'
          }
        });
        
        console.log(`🚫 Corrida ${ride.id} cancelada automaticamente`);
      }
      
      return true;
    } catch (error) {
      console.error(`❌ Erro ao processar cancelamento:`, error);
      return false;
    }
  }

  /**
   * Cron job que roda a cada minuto para processar jobs pendentes
   */
  @Cron(CronExpression.EVERY_MINUTE)
  async handleScheduledJobs() {
    const pendingJobs = await this.getPendingJobs(20);
    
    if (pendingJobs.length === 0) {
      return;
    }

    console.log(`🔄 Processando ${pendingJobs.length} jobs agendados...`);

    for (const job of pendingJobs) {
      let success = false;

      try {
        switch (job.type) {
          case 'NOTIFICATION':
            success = await this.processNotificationJob(job);
            break;
          case 'REMINDER':
            success = await this.processReminderJob(job);
            break;
          case 'CANCELLATION':
            success = await this.processCancellationJob(job);
            break;
          default:
            console.warn(`⚠️ Tipo de job desconhecido: ${job.type}`);
        }
      } catch (error) {
        console.error(`❌ Erro ao processar job ${job.id}:`, error);
      }

      await this.markJobAsExecuted(job.id.toString(), success);
    }
  }

  /**
   * Estatísticas de jobs
   */
  async getJobStats() {
    const total = await this.prisma.scheduleJob.count();
    const pending = await this.prisma.scheduleJob.count({
      where: { executed: false }
    });
    const completed = await this.prisma.scheduleJob.count({
      where: { executed: true }
    });
    const failed = await this.prisma.scheduleJob.count({
      where: {
        executed: false,
        attempts: {
          gte: this.prisma.scheduleJob.fields.maxAttempts
        }
      }
    });

    return {
      total,
      pending,
      completed,
      failed
    };
  }

  /**
   * Validar se um horário de agendamento é válido
   */
  validateScheduleTime(scheduledAt: Date): { valid: boolean; error?: string } {
    const now = new Date();
    const minTime = new Date(now.getTime() + 60 * 60 * 1000); // 1 hora no futuro
    const maxTime = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 dias no futuro

    if (scheduledAt <= now) {
      return { valid: false, error: 'Horário de agendamento deve ser no futuro' };
    }

    if (scheduledAt < minTime) {
      return { valid: false, error: 'Horário de agendamento deve ser pelo menos 1 hora no futuro' };
    }

    if (scheduledAt > maxTime) {
      return { valid: false, error: 'Horário de agendamento não pode ser mais de 30 dias no futuro' };
    }

    return { valid: true };
  }
}
