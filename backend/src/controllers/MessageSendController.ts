import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { messageQueueService } from '../services/MessageQueueService';

export class MessageSendController {
  async send(req: AuthenticatedRequest, res: Response) {
    try {
      const { opportunityId, clientCompanyId, canal, destinatario, assunto, conteudo } = req.body;

      if (!canal || !destinatario || !conteudo) {
        return res.status(400).json({ error: 'Os campos canal, destinatario e conteudo são obrigatórios.' });
      }

      if (canal !== 'EMAIL' && canal !== 'WHATSAPP') {
        return res.status(400).json({ error: 'O canal deve ser "EMAIL" ou "WHATSAPP".' });
      }

      const log = await messageQueueService.addToQueue({
        userId: req.userId!,
        opportunityId,
        clientCompanyId,
        canal,
        tipo: 'MANUAL',
        destinatario,
        assunto,
        conteudo,
      });

      res.status(202).json({
        success: true,
        message: 'Mensagem adicionada à fila de envio com sucesso.',
        logId: log.id,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async sendAuto(req: AuthenticatedRequest, res: Response) {
    try {
      const { opportunityId, clientCompanyId, canal, destinatario, assunto, conteudo } = req.body;

      if (!canal || !destinatario || !conteudo) {
        return res.status(400).json({ error: 'Os campos canal, destinatario e conteudo são obrigatórios.' });
      }

      if (canal !== 'EMAIL' && canal !== 'WHATSAPP') {
        return res.status(400).json({ error: 'O canal deve ser "EMAIL" ou "WHATSAPP".' });
      }

      const log = await messageQueueService.addToQueue({
        userId: req.userId!,
        opportunityId,
        clientCompanyId,
        canal,
        tipo: 'AUTOMATICO',
        destinatario,
        assunto,
        conteudo,
      });

      res.status(202).json({
        success: true,
        message: 'Mensagem automática adicionada à fila de envio com sucesso.',
        logId: log.id,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}
