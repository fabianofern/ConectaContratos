import prisma from '../config/database';
import { logger } from '../utils/logger';

export class MessageConfigService {
  async getConfigByUserId(userId: string) {
    try {
      let config = await prisma.messageConfig.findUnique({
        where: { userId },
      });

      if (!config) {
        logger.info(`Criando MessageConfig default para o usuário ${userId}`);
        config = await prisma.messageConfig.create({
          data: {
            userId,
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

      return config;
    } catch (error) {
      logger.error(`Erro no MessageConfigService.getConfigByUserId para o usuário ${userId}:`, error);
      throw error;
    }
  }

  async updateConfig(userId: string, data: any) {
    try {
      // Garante que a config existe primeiro
      await this.getConfigByUserId(userId);

      const updated = await prisma.messageConfig.update({
        where: { userId },
        data: {
          emailApiKey: data.emailApiKey !== undefined ? data.emailApiKey : undefined,
          emailFrom: data.emailFrom !== undefined ? data.emailFrom : undefined,
          emailName: data.emailName !== undefined ? data.emailName : undefined,
          emailActive: data.emailActive !== undefined ? data.emailActive : undefined,
          whatsappUrl: data.whatsappUrl !== undefined ? data.whatsappUrl : undefined,
          whatsappApiKey: data.whatsappApiKey !== undefined ? data.whatsappApiKey : undefined,
          whatsappInstanceName: data.whatsappInstanceName !== undefined ? data.whatsappInstanceName : undefined,
          whatsappInstanceStatus: data.whatsappInstanceStatus !== undefined ? data.whatsappInstanceStatus : undefined,
          whatsappNumber: data.whatsappNumber !== undefined ? data.whatsappNumber : undefined,
          whatsappActive: data.whatsappActive !== undefined ? data.whatsappActive : undefined,
          autoEvents: data.autoEvents !== undefined ? data.autoEvents : undefined,
        },
      });

      return updated;
    } catch (error) {
      logger.error(`Erro ao atualizar MessageConfig para o usuário ${userId}:`, error);
      throw error;
    }
  }
}
