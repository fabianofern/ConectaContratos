import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { AutomationConfigService } from '../services/AutomationConfigService';

const configService = new AutomationConfigService();

export class AutomationConfigController {
  async list(req: AuthenticatedRequest, res: Response) {
    try {
      const configs = await configService.list(req.userId!);
      res.json(configs);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getById(req: AuthenticatedRequest, res: Response) {
    try {
      const config = await configService.getById(req.params.id, req.userId!);
      res.json(config);
    } catch (error: any) {
      res.status(404).json({ error: error.message });
    }
  }

  async create(req: AuthenticatedRequest, res: Response) {
    try {
      const config = await configService.create(req.userId!, req.body);
      res.status(201).json(config);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async update(req: AuthenticatedRequest, res: Response) {
    try {
      const config = await configService.update(req.params.id, req.userId!, req.body);
      res.json(config);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async updateStatus(req: AuthenticatedRequest, res: Response) {
    try {
      const { ativa } = req.body;
      const config = await configService.updateStatus(req.params.id, req.userId!, ativa);
      res.json(config);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async delete(req: AuthenticatedRequest, res: Response) {
    try {
      await configService.delete(req.params.id, req.userId!);
      res.status(204).send();
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async getStats(req: AuthenticatedRequest, res: Response) {
    try {
      const stats = await configService.getStats(req.userId!);
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}
