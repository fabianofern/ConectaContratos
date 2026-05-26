import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { ClientCompanyService } from '../services/ClientCompanyService';
import { ClientCompanyStatsService } from '../services/ClientCompanyStatsService';
import { PrismaClient } from '@prisma/client';

const clientCompanyService = new ClientCompanyService();
const clientCompanyStatsService = new ClientCompanyStatsService();
const prisma = new PrismaClient();

export class ClientCompanyController {
  
  async create(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.userId;
      if (!userId) {
        res.status(401).json({ error: 'Usuário não autenticado.' });
        return;
      }

      const { nome, email, whatsapp, produtosInteresse, anotacoes } = req.body;

      if (!nome || !email || !produtosInteresse || !Array.isArray(produtosInteresse) || produtosInteresse.length === 0) {
        res.status(400).json({ error: 'Dados obrigatórios ausentes: nome, email, produtosInteresse.' });
        return;
      }

      const client = await clientCompanyService.createClientCompany({
        userId,
        nome,
        email,
        whatsapp,
        produtosInteresse,
        anotacoes
      });

      res.status(201).json(client);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Erro ao criar cliente.' });
    }
  }

  async list(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.userId;
      if (!userId) {
        res.status(401).json({ error: 'Usuário não autenticado.' });
        return;
      }

      const { search, produto, status } = req.query;

      const clients = await clientCompanyService.listClientCompanies(userId, {
        search: search as string,
        produto: produto as string,
        status: status as 'ativo' | 'inativo' | 'todos'
      });

      res.status(200).json(clients);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Erro ao listar clientes.' });
    }
  }

  async getById(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.userId;
      const { id } = req.params;

      if (!userId) {
        res.status(401).json({ error: 'Usuário não autenticado.' });
        return;
      }

      const client = await clientCompanyService.getClientCompanyById(id, userId);
      res.status(200).json(client);
    } catch (error: any) {
      res.status(404).json({ error: error.message || 'Erro ao buscar cliente.' });
    }
  }

  async update(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.userId;
      const { id } = req.params;

      if (!userId) {
        res.status(401).json({ error: 'Usuário não autenticado.' });
        return;
      }

      const { nome, email, whatsapp, produtosInteresse, anotacoes, ativo } = req.body;

      const client = await clientCompanyService.updateClientCompany(id, userId, {
        nome,
        email,
        whatsapp,
        produtosInteresse,
        anotacoes,
        ativo
      });

      res.status(200).json(client);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Erro ao atualizar cliente.' });
    }
  }

  async updateStatus(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.userId;
      const { id } = req.params;
      const { ativo } = req.body;

      if (!userId) {
        res.status(401).json({ error: 'Usuário não autenticado.' });
        return;
      }

      if (typeof ativo !== 'boolean') {
        res.status(400).json({ error: 'Status "ativo" deve ser um booleano.' });
        return;
      }

      const client = await clientCompanyService.updateClientCompany(id, userId, { ativo });
      res.status(200).json(client);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Erro ao atualizar status.' });
    }
  }

  async softDelete(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.userId;
      const { id } = req.params;

      if (!userId) {
        res.status(401).json({ error: 'Usuário não autenticado.' });
        return;
      }

      const client = await clientCompanyService.softDelete(id, userId);
      res.status(200).json(client);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Erro ao excluir cliente.' });
    }
  }

  async getOpportunities(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.userId;
      const { id } = req.params;

      if (!userId) {
        res.status(401).json({ error: 'Usuário não autenticado.' });
        return;
      }

      // Verify if client belongs to user
      await clientCompanyService.getClientCompanyById(id, userId);

      const opportunities = await prisma.opportunity.findMany({
        where: { clientCompanyId: id, userId },
        include: { contract: true },
        orderBy: { createdAt: 'desc' }
      });

      res.status(200).json(opportunities);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Erro ao listar oportunidades do cliente.' });
    }
  }

  async getStats(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.userId;
      const { id } = req.params;

      if (!userId) {
        res.status(401).json({ error: 'Usuário não autenticado.' });
        return;
      }

      const stats = await clientCompanyStatsService.getStats(id, userId);
      res.status(200).json(stats);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Erro ao buscar estatísticas.' });
    }
  }

  async exportCsv(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.userId;
      if (!userId) {
        res.status(401).json({ error: 'Usuário não autenticado.' });
        return;
      }

      const clients = await clientCompanyService.listClientCompanies(userId, { status: 'todos' });
      
      const csvLines = [
        'Nome,Email,WhatsApp,Produtos de Interesse,Status,Total Oportunidades,Anotações'
      ];

      for (const client of clients) {
        const stats = await clientCompanyStatsService.getStats(client.id, userId);
        const line = [
          `"${client.nome}"`,
          `"${client.email}"`,
          `"${client.whatsapp || ''}"`,
          `"${client.produtosInteresse.join(';')}"`,
          client.ativo ? '"Ativo"' : '"Inativo"',
          stats.totalOportunidades,
          `"${client.anotacoes || ''}"`
        ].join(',');
        csvLines.push(line);
      }

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename=clientes.csv');
      res.status(200).send(csvLines.join('\\n'));
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Erro ao exportar CSV.' });
    }
  }
}
