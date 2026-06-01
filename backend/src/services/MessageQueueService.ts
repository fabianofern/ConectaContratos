import prisma from '../config/database';
import { EmailService } from './EmailService';
import { WhatsAppService } from './WhatsAppService';
import { logger } from '../utils/logger';

export class MessageQueueService {
  private emailService = new EmailService();
  private whatsAppService = new WhatsAppService();

  /**
   * Adiciona uma mensagem à fila (status PENDENTE no MessageLog)
   */
  async addToQueue(data: {
    userId: string;
    opportunityId?: string;
    clientCompanyId?: string;
    canal: 'EMAIL' | 'WHATSAPP';
    tipo: 'MANUAL' | 'AUTOMATICO';
    destinatario: string;
    assunto?: string;
    conteudo: string;
  }) {
    try {
      // Busca ou cria a configuração do usuário
      let config = await prisma.messageConfig.findUnique({
        where: { userId: data.userId },
      });

      if (!config) {
        config = await prisma.messageConfig.create({
          data: {
            userId: data.userId,
            emailActive: false,
            whatsappActive: false,
            whatsappUrl: 'http://localhost:8080',
            autoEvents: {
              oportunidadeCriada: true,
              oportunidadeGanhou: false,
              lembreteVencendo: true,
              erroColeta: true,
            },
          },
        });
      }

      const log = await prisma.messageLog.create({
        data: {
          configId: config.id,
          opportunityId: data.opportunityId || null,
          clientCompanyId: data.clientCompanyId || null,
          canal: data.canal,
          tipo: data.tipo,
          destinatario: data.destinatario,
          assunto: data.assunto || null,
          conteudo: data.conteudo,
          status: 'PENDENTE',
        },
      });

      logger.info(`Mensagem adicionada à fila (ID: ${log.id}, Canal: ${data.canal}, Destinatário: ${data.destinatario})`);
      return log;
    } catch (error) {
      logger.error('Erro ao adicionar mensagem à fila:', error);
      throw error;
    }
  }

  /**
   * Processa as mensagens com status PENDENTE
   */
  async processQueue() {
    try {
      const pendingLogs = await prisma.messageLog.findMany({
        where: { status: 'PENDENTE' },
        include: { config: true },
        orderBy: { createdAt: 'asc' },
        take: 20, // Processa no máximo 20 por vez
      });

      if (pendingLogs.length === 0) {
        return;
      }

      logger.info(`Processando fila de mensagens: ${pendingLogs.length} pendente(s) encontrada(s).`);

      for (const log of pendingLogs) {
        const config = log.config;

        if (log.canal === 'EMAIL') {
          if (!config.emailActive) {
            await this.markAsError(log.id, 'Canal E-mail (Resend) não está ativo nas configurações.');
            continue;
          }
          if (!config.emailApiKey || !config.emailFrom) {
            await this.markAsError(log.id, 'Configurações de E-mail (API Key ou Remetente) incompletas.');
            continue;
          }

          logger.info(`Processando envio de e-mail ID ${log.id} para ${log.destinatario}`);
          const res = await this.emailService.send(
            config.emailApiKey,
            config.emailFrom,
            config.emailName || 'ConectaContratos',
            log.destinatario,
            log.assunto || 'Nova Oportunidade - ConectaContratos',
            log.conteudo
          );

          if (res.success) {
            await this.markAsSent(log.id);
          } else {
            await this.markAsError(log.id, res.error || 'Erro desconhecido ao enviar e-mail.');
          }

        } else if (log.canal === 'WHATSAPP') {
          if (!config.whatsappActive) {
            await this.markAsError(log.id, 'Canal WhatsApp (Evolution API) não está ativo nas configurações.');
            continue;
          }
          if (!config.whatsappUrl || !config.whatsappApiKey || !config.whatsappInstanceName) {
            await this.markAsError(log.id, 'Configurações de WhatsApp (URL, API Key ou Instância) incompletas.');
            continue;
          }

          logger.info(`Processando envio de WhatsApp ID ${log.id} para ${log.destinatario}`);
          const res = await this.whatsAppService.sendText(
            config.whatsappUrl,
            config.whatsappApiKey,
            config.whatsappInstanceName,
            log.destinatario,
            log.conteudo
          );

          if (res.success) {
            await this.markAsSent(log.id);
          } else {
            await this.markAsError(log.id, res.error || 'Erro desconhecido ao enviar WhatsApp.');
          }
        }
      }
    } catch (error) {
      logger.error('Erro ao processar a fila de mensagens:', error);
    }
  }

  private async markAsSent(id: string) {
    await prisma.messageLog.update({
      where: { id },
      data: {
        status: 'ENVIADO',
        sentAt: new Date(),
        erro: null,
      },
    });
  }

  private async markAsError(id: string, erro: string) {
    await prisma.messageLog.update({
      where: { id },
      data: {
        status: 'ERRO',
        erro,
      },
    });
  }
}
export const messageQueueService = new MessageQueueService();
