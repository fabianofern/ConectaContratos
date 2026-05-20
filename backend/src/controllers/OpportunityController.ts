import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { OpportunityService } from '../services/OpportunityService';
import { DashboardService } from '../services/DashboardService';
import { CsvExportService } from '../services/CsvExportService';
import { OpportunityStatus } from '@prisma/client';

const opportunityService = new OpportunityService();
const dashboardService = new DashboardService();
const csvExportService = new CsvExportService();

export class OpportunityController {
  async create(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.userId!;
      const data = req.body;
      const opportunity = await opportunityService.createOpportunity({ ...data, userId });
      res.status(201).json(opportunity);
    } catch (error: any) {
      if (error.message === 'Contrato já salvo como oportunidade por este usuário.') {
        res.status(409).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Erro ao criar oportunidade.' });
      }
    }
  }

  async list(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.userId!;
      const { status, excludeStatus } = req.query;

      const filters: any = {};
      if (status) {
        filters.status = (status as string).split(',') as OpportunityStatus[];
      }
      if (excludeStatus) {
        filters.excludeStatus = (excludeStatus as string).split(',') as OpportunityStatus[];
      }

      const opportunities = await opportunityService.listOpportunities(userId, filters);
      res.json(opportunities);
    } catch (error: any) {
      res.status(500).json({ error: 'Erro ao listar oportunidades.' });
    }
  }

  async get(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.userId!;
      const { id } = req.params;
      const opportunity = await opportunityService.getOpportunity(id, userId);
      if (!opportunity) {
        return res.status(404).json({ error: 'Oportunidade não encontrada.' });
      }
      res.json(opportunity);
    } catch (error: any) {
      res.status(500).json({ error: 'Erro ao buscar oportunidade.' });
    }
  }

  async update(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.userId!;
      const { id } = req.params;
      const data = req.body;
      const opportunity = await opportunityService.updateOpportunity(id, userId, data);
      res.json(opportunity);
    } catch (error: any) {
      res.status(500).json({ error: 'Erro ao atualizar oportunidade.' });
    }
  }

  async updateStatus(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.userId!;
      const { id } = req.params;
      const { estado, motivoPerda, comissaoNota, valorFechado } = req.body;
      const opportunity = await opportunityService.updateStatus(id, userId, estado, motivoPerda, comissaoNota, valorFechado);
      res.json(opportunity);
    } catch (error: any) {
      res.status(500).json({ error: 'Erro ao atualizar status da oportunidade.' });
    }
  }

  async delete(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.userId!;
      const { id } = req.params;
      await opportunityService.updateStatus(id, userId, OpportunityStatus.ARQUIVADA);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: 'Erro ao arquivar oportunidade.' });
    }
  }

  async check(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.userId!;
      const { contractId } = req.params;
      const exists = await opportunityService.checkExists(contractId, userId);
      res.json({ exists });
    } catch (error: any) {
      res.status(500).json({ error: 'Erro ao verificar oportunidade.' });
    }
  }

  async exportCsv(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.userId!;
      const { status, excludeStatus } = req.query;

      const filters: any = {};
      if (status) {
        filters.status = (status as string).split(',') as OpportunityStatus[];
      }
      if (excludeStatus) {
        filters.excludeStatus = (excludeStatus as string).split(',') as OpportunityStatus[];
      }

      const csv = await csvExportService.exportOpportunities(userId, filters);

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="oportunidades.csv"');
      res.send(csv);
    } catch (error: any) {
      res.status(500).json({ error: 'Erro ao exportar CSV.' });
    }
  }

  async getDashboardStats(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.userId!;
      const stats = await dashboardService.getStats(userId);
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ error: 'Erro ao carregar estatísticas do dashboard.' });
    }
  }

  async getDashboardPipeline(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.userId!;
      const pipeline = await dashboardService.getPipeline(userId);
      res.json(pipeline);
    } catch (error: any) {
      res.status(500).json({ error: 'Erro ao carregar pipeline do dashboard.' });
    }
  }

  async getDashboardReminders(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.userId!;
      const reminders = await dashboardService.getTodayReminders(userId);
      res.json(reminders);
    } catch (error: any) {
      res.status(500).json({ error: 'Erro ao carregar lembretes do dashboard.' });
    }
  }
}
