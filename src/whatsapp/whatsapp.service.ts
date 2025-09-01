import { Injectable, Logger } from '@nestjs/common';

export interface WhatsAppMessage {
  to: string;
  message: string;
  retornoId?: number;
}

@Injectable()
export class WhatsAppService {
  private readonly logger = new Logger(WhatsAppService.name);

  async sendMessage(data: WhatsAppMessage): Promise<boolean> {
    try {
      // Por enquanto, apenas logamos a mensagem
      // TODO: Integrar com API real do WhatsApp (Business API, etc.)
      this.logger.log(`📱 WhatsApp Message to ${data.to}: ${data.message}`);
      
      if (data.retornoId) {
        this.logger.log(`🚚 Retorno ID: ${data.retornoId}`);
      }

      // Simular envio bem-sucedido
      return true;
    } catch (error) {
      this.logger.error(`Failed to send WhatsApp message: ${error.message}`);
      return false;
    }
  }

  async publishRetornoToGroups(retorno: any): Promise<boolean> {
    try {
      const message = this.formatRetornoMessage(retorno);
      
      // Lista de grupos/contatos onde publicar (configurável)
      const groups = [
        'Grupo Retornos SP',
        'Retornos Interior',
        'Marketplace Guincho'
      ];

      this.logger.log(`📢 Publishing retorno ${retorno.id} to ${groups.length} groups`);
      
      for (const group of groups) {
        await this.sendMessage({
          to: group,
          message,
          retornoId: retorno.id
        });
      }

      return true;
    } catch (error) {
      this.logger.error(`Failed to publish retorno to WhatsApp groups: ${error.message}`);
      return false;
    }
  }

  private formatRetornoMessage(retorno: any): string {
    const dataFormatada = new Date(retorno.dataHoraSaida).toLocaleString('pt-BR');
    const precoTotal = (retorno.distanciaKm * retorno.valorKm).toFixed(2);

    return `🚚 *RETORNO DISPONÍVEL*

📍 *Origem:* ${retorno.origem}
🎯 *Destino:* ${retorno.destino}
📅 *Data/Hora:* ${dataFormatada}
📏 *Distância:* ${retorno.distanciaKm} km
💰 *Valor/km:* R$ ${retorno.valorKm.toFixed(2)}
💸 *Total:* R$ ${precoTotal}
🪑 *Vagas:* ${retorno.vagasDisponiveis}

${retorno.observacoes ? `📝 *Obs:* ${retorno.observacoes}\n` : ''}
🏢 *Empresa:* ${retorno.empresa?.nome || 'N/A'}

Para reservar, entre em contato!`;
  }
}
