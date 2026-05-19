import { Request, Response } from 'express';
import { LogService } from '../services/LogService';

export class LogController {
  static async index(req: Request, res: Response) {
    try {
      const { resolved, operation } = req.query;
      
      const logs = await LogService.listLogs({
        resolved: resolved === 'true' ? true : resolved === 'false' ? false : undefined,
        operation: operation as string
      });

      return res.json(logs);
    } catch (error) {
      return res.status(500).json({ error: 'Erro ao listar logs' });
    }
  }

  static async resolve(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const log = await LogService.resolve(id);
      return res.json(log);
    } catch (error) {
      return res.status(500).json({ error: 'Erro ao resolver log' });
    }
  }
}
