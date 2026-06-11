import { Request, Response } from 'express';
import { ColetaService } from '../services/ColetaService';
import { ContractImportService } from '../services/ContractImportService';
import prisma from '../config/database';
import { logger } from '../utils/logger';

export class ColetaController {
  /**
   * POST /api/coleta/executar
   * Dispara coleta manual (para testes ou admin)
   */
  async executarManual(req: Request, res: Response) {
    try {
      // Dispara a coleta em background para não travar a requisição
      ColetaService.executarColetaDiaria().catch(err => {
        logger.error('Erro na coleta manual em background', err);
      });
      res.json({ success: true, message: 'Coleta manual iniciada em background' });
    } catch (error) {
      logger.error('Erro na coleta manual', error);
      res.status(500).json({ success: false, error: 'Erro ao iniciar coleta manual' });
    }
  }

  /**
   * GET /api/coleta/historico
   * Lista histórico de coletas
   */
  async listarHistorico(req: Request, res: Response) {
    try {
      const historico = await prisma.coletaSchedule.findMany({
        orderBy: { createdAt: 'desc' },
        take: 50,
      });

      res.json({ success: true, data: historico });
    } catch (error) {
      logger.error('Erro ao listar histórico', error);
      res.status(500).json({ success: false, error: 'Erro ao listar histórico' });
    }
  }

  /**
   * POST /api/coleta/cancelar
   * Cancela a coleta em execução
   */
  async cancelarColeta(req: Request, res: Response) {
    try {
      ContractImportService.cancelar();

      // Atualiza qualquer coleta que esteja RUNNING para FAILED
      const runningSchedules = await prisma.coletaSchedule.findMany({
        where: { status: 'RUNNING' }
      });

      for (const schedule of runningSchedules) {
        await prisma.coletaSchedule.update({
          where: { id: schedule.id },
          data: {
            status: 'FAILED',
            errorMessage: 'Cancelado pelo usuário',
            completedAt: new Date()
          }
        });
      }

      res.json({ success: true, message: 'Coleta cancelada com sucesso' });
    } catch (error) {
      logger.error('Erro ao cancelar coleta', error);
      res.status(500).json({ success: false, error: 'Erro ao cancelar coleta' });
    }
  }

  /**
   * POST /api/coleta/limpar-vencidos
   * Limpa manualmente contratos vencidos do banco
   */
  async limparVencidos(req: Request, res: Response) {
    try {
      const result = await ColetaService.limparContratosVencidos();
      res.json({ success: true, excluidos: result.excluidos });
    } catch (error) {
      logger.error('Erro ao limpar contratos vencidos manual', error);
      res.status(500).json({ success: false, error: 'Erro ao limpar contratos vencidos' });
    }
  }
}
