import prisma from '../config/database';
import { logger } from '../utils/logger';

export class MessageLogService {
  async listLogsByUserId(userId: string, limit = 50, offset = 0) {
    try {
      const config = await prisma.messageConfig.findUnique({
        where: { userId },
      });

      if (!config) {
        return [];
      }

      return await prisma.messageLog.findMany({
        where: { configId: config.id },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      });
    } catch (error) {
      logger.error(`Erro no MessageLogService.listLogsByUserId para o usuário ${userId}:`, error);
      throw error;
    }
  }

  async getLogById(id: string) {
    try {
      return await prisma.messageLog.findUnique({
        where: { id },
      });
    } catch (error) {
      logger.error(`Erro ao buscar log ${id}:`, error);
      throw error;
    }
  }

  async createLog(data: {
    configId: string;
    opportunityId?: string;
    clientCompanyId?: string;
    canal: 'EMAIL' | 'WHATSAPP';
    tipo: 'MANUAL' | 'AUTOMATICO';
    destinatario: string;
    assunto?: string;
    conteudo: string;
    status?: 'PENDENTE' | 'ENVIADO' | 'ERRO';
    erro?: string;
  }) {
    try {
      return await prisma.messageLog.create({
        data: {
          configId: data.configId,
          opportunityId: data.opportunityId || null,
          clientCompanyId: data.clientCompanyId || null,
          canal: data.canal,
          tipo: data.tipo,
          destinatario: data.destinatario,
          assunto: data.assunto || null,
          conteudo: data.conteudo,
          status: data.status || 'PENDENTE',
          erro: data.erro || null,
        },
      });
    } catch (error) {
      logger.error('Erro ao criar MessageLog:', error);
      throw error;
    }
  }

  async updateLog(id: string, data: { status: 'PENDENTE' | 'ENVIADO' | 'ERRO'; erro?: string; sentAt?: Date }) {
    try {
      return await prisma.messageLog.update({
        where: { id },
        data: {
          status: data.status,
          erro: data.erro !== undefined ? data.erro : undefined,
          sentAt: data.sentAt !== undefined ? data.sentAt : undefined,
        },
      });
    } catch (error) {
      logger.error(`Erro ao atualizar MessageLog ${id}:`, error);
      throw error;
    }
  }
}
