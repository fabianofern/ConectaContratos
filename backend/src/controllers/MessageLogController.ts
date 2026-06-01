import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { MessageLogService } from '../services/MessageLogService';

const logService = new MessageLogService();

export class MessageLogController {
  async list(req: AuthenticatedRequest, res: Response) {
    try {
      const limit = parseInt(req.query.limit as string || '50', 10);
      const offset = parseInt(req.query.offset as string || '0', 10);
      const logs = await logService.listLogsByUserId(req.userId!, limit, offset);
      res.json(logs);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getById(req: AuthenticatedRequest, res: Response) {
    try {
      const log = await logService.getLogById(req.params.id);
      if (!log) {
        return res.status(404).json({ error: 'Log de mensagem não encontrado' });
      }
      res.json(log);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async retry(req: AuthenticatedRequest, res: Response) {
    try {
      const log = await logService.getLogById(req.params.id);
      if (!log) {
        return res.status(404).json({ error: 'Log de mensagem não encontrado' });
      }

      // Reinicia o log mudando para PENDENTE para que o Cron processe novamente
      const updated = await logService.updateLog(log.id, {
        status: 'PENDENTE',
        erro: undefined,
      });

      res.json({ success: true, log: updated });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}
