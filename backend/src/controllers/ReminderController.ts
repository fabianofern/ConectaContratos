import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { ReminderService } from '../services/ReminderService';

const reminderService = new ReminderService();

export class ReminderController {
  async create(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.userId!;
      const { id: opportunityId } = req.params;
      const data = req.body;

      if (data.dataHora) data.dataHora = new Date(data.dataHora);

      const reminder = await reminderService.addReminder(userId, opportunityId, data);
      res.status(201).json(reminder);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Erro ao criar lembrete.' });
    }
  }

  async list(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.userId!;
      const reminders = await reminderService.listReminders(userId);
      res.json(reminders);
    } catch (error: any) {
      res.status(500).json({ error: 'Erro ao listar lembretes.' });
    }
  }

  async complete(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.userId!;
      const { id } = req.params;
      const reminder = await reminderService.markAsCompleted(userId, id);
      res.json(reminder);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Erro ao marcar lembrete como concluído.' });
    }
  }

  async delete(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.userId!;
      const { id } = req.params;
      await reminderService.deleteReminder(userId, id);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Erro ao remover lembrete.' });
    }
  }
}
