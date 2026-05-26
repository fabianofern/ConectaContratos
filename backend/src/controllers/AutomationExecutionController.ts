import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { AutomationExecutionService } from '../services/AutomationExecutionService';

const executionService = new AutomationExecutionService();

export class AutomationExecutionController {
  async execute(req: AuthenticatedRequest, res: Response) {
    try {
      // Inicia a execução em background e retorna o ID do log
      // para o frontend poder acompanhar o progresso
      const configId = req.params.id;
      const userId = req.userId!;
      
      const log = await executionService.startExecution(configId, userId);
      
      res.status(202).json({
        message: 'Execução iniciada',
        logId: log.id,
      });
      
      // Continua a execução de forma assíncrona
      executionService.processPhases(configId, userId, log.id).catch(console.error);
      
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async cancel(req: AuthenticatedRequest, res: Response) {
    try {
      const logId = req.params.logId;
      await executionService.cancelExecution(logId);
      res.json({ message: 'Cancelamento solicitado (graceful stop)' });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async status(req: AuthenticatedRequest, res: Response) {
    try {
      const logId = req.params.logId;
      const status = await executionService.getExecutionStatus(logId);
      res.json(status);
    } catch (error: any) {
      res.status(404).json({ error: error.message });
    }
  }
}
