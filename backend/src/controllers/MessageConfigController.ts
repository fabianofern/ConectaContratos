import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { MessageConfigService } from '../services/MessageConfigService';
import { WhatsAppService } from '../services/WhatsAppService';
import { EmailService } from '../services/EmailService';

const configService = new MessageConfigService();
const whatsAppService = new WhatsAppService();
const emailService = new EmailService();

export class MessageConfigController {
  async getConfig(req: AuthenticatedRequest, res: Response) {
    try {
      const config = await configService.getConfigByUserId(req.userId!);
      res.json(config);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async update(req: AuthenticatedRequest, res: Response) {
    try {
      const config = await configService.updateConfig(req.userId!, req.body);
      res.json(config);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async getWhatsappStatus(req: AuthenticatedRequest, res: Response) {
    try {
      const config = await configService.getConfigByUserId(req.userId!);
      if (!config.whatsappUrl || !config.whatsappApiKey || !config.whatsappInstanceName) {
        return res.json({ status: 'DISCONNECTED', message: 'Configuração incompleta' });
      }

      const phoneNumber = req.query.number as string;

      const status = await whatsAppService.getStatus(
        config.whatsappUrl,
        config.whatsappApiKey,
        config.whatsappInstanceName,
        phoneNumber
      );

      res.json(status);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async disconnectWhatsapp(req: AuthenticatedRequest, res: Response) {
    try {
      const config = await configService.getConfigByUserId(req.userId!);
      if (!config.whatsappUrl || !config.whatsappApiKey || !config.whatsappInstanceName) {
        return res.status(400).json({ error: 'Configuração de WhatsApp incompleta.' });
      }

      const success = await whatsAppService.disconnectInstance(
        config.whatsappUrl,
        config.whatsappApiKey,
        config.whatsappInstanceName
      );

      res.json({ success });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async testEmailSend(req: AuthenticatedRequest, res: Response) {
    try {
      const { to } = req.body;
      if (!to) {
        return res.status(400).json({ error: 'Destinatário "to" é obrigatório.' });
      }

      const config = await configService.getConfigByUserId(req.userId!);
      if (!config.emailApiKey || !config.emailFrom) {
        return res.status(400).json({ error: 'Configuração de e-mail incompleta (API Key ou Remetente).' });
      }

      const resSend = await emailService.send(
        config.emailApiKey,
        config.emailFrom,
        config.emailName || 'ConectaContratos',
        to,
        'E-mail de Teste - ConectaContratos',
        '<p>Olá! Este é um e-mail de teste enviado para validar suas configurações do Resend na ConectaContratos. Se você o recebeu, as configurações estão corretas! 🎉</p>'
      );

      if (resSend.success) {
        res.json({ success: true, messageId: resSend.messageId });
      } else {
        res.status(400).json({ error: resSend.error });
      }
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}
