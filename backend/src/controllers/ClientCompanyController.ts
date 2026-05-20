import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { ClientCompanyService } from '../services/ClientCompanyService';

const clientCompanyService = new ClientCompanyService();

export class ClientCompanyController {
  async create(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.userId!;
      const data = req.body;
      const company = await clientCompanyService.addClientCompany(userId, data);
      res.status(201).json(company);
    } catch (error: any) {
      res.status(500).json({ error: 'Erro ao criar empresa cliente.' });
    }
  }

  async list(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.userId!;
      const companies = await clientCompanyService.listClientCompanies(userId);
      res.json(companies);
    } catch (error: any) {
      res.status(500).json({ error: 'Erro ao listar empresas cliente.' });
    }
  }

  async update(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.userId!;
      const { id } = req.params;
      const data = req.body;
      const company = await clientCompanyService.updateClientCompany(userId, id, data);
      res.json(company);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Erro ao atualizar empresa cliente.' });
    }
  }

  async delete(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.userId!;
      const { id } = req.params;
      await clientCompanyService.deleteClientCompany(userId, id);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Erro ao remover empresa cliente.' });
    }
  }
}
