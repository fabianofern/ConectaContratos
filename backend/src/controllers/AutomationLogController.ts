import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { AutomationLogService } from '../services/AutomationLogService';

const logService = new AutomationLogService();

export class AutomationLogController {
  async listLogs(req: AuthenticatedRequest, res: Response) {
    try {
      const configId = req.query.configId as string | undefined;
      const logs = await logService.listLogs(configId);
      res.json(logs);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getLogById(req: AuthenticatedRequest, res: Response) {
    try {
      const log = await logService.getLogById(req.params.id);
      if (!log) {
        return res.status(404).json({ error: 'Log não encontrado' });
      }
      res.json(log);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}
