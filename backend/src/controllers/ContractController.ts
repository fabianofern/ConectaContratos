import { Request, Response } from 'express';
import { ContractImportService } from '../services/ContractImportService';
import prisma from '../config/database';
import { logger } from '../utils/logger';

export class ContractController {
  /**
   * GET /api/contracts
   * Lista contratos com filtros
   */
  async list(req: Request, res: Response) {
    try {
      const {
        palavraChave,
        uf,
        esfera,
        poder,
        valorMinimo,
        tipoContrato,
        categoriaProcessoId,
        dataInicial,
        dataFinal,
        pagina = 1,
        tamanhoPagina = 50,
      } = req.query;

      // Construir where do Prisma
      const where: any = {};

      if (palavraChave) {
        where.objetoContrato = {
          contains: palavraChave as string,
          mode: 'insensitive',
        };
      }

      if (uf) where.unidadeUf = uf;
      if (esfera) where.esfera = esfera;
      if (poder) where.poder = poder;
      if (tipoContrato) where.tipoContrato = tipoContrato;
      if (categoriaProcessoId) where.categoriaProcessoId = parseInt(categoriaProcessoId as string);

      if (valorMinimo) {
        where.valorGlobal = {
          gte: parseFloat(valorMinimo as string),
        };
      }

      if (dataInicial || dataFinal) {
        where.dataAssinatura = {};
        if (dataInicial) where.dataAssinatura.gte = new Date(dataInicial as string);
        if (dataFinal) where.dataAssinatura.lte = new Date(dataFinal as string);
      }

      const skip = (parseInt(pagina as string) - 1) * parseInt(tamanhoPagina as string);

      const [contracts, total] = await Promise.all([
        prisma.contract.findMany({
          where,
          skip,
          take: parseInt(tamanhoPagina as string),
          orderBy: { dataAssinatura: 'desc' },
          include: { files: true },
        }),
        prisma.contract.count({ where }),
      ]);

      res.json({
        success: true,
        data: {
          contracts,
          total,
          pagina: parseInt(pagina as string),
          totalPaginas: Math.ceil(total / parseInt(tamanhoPagina as string)),
        },
      });
    } catch (error) {
      logger.error('Erro ao listar contratos', error);
      res.status(500).json({ success: false, error: 'Erro ao listar contratos' });
    }
  }

  /**
   * POST /api/contracts/fetch
   * Busca contratos da PNCP e salva no banco
   */
  async fetchFromPNCP(req: Request, res: Response) {
    const { dataInicial, dataFinal, cnpjOrgao, pagina = 1 } = req.body;

    if (!dataInicial || !dataFinal) {
      return res.status(400).json({
        success: false,
        error: 'dataInicial e dataFinal são obrigatórios (formato: YYYYMMDD)',
      });
    }

    try {
      const stats = await ContractImportService.importarContratos(dataInicial, dataFinal, { ...req.body, pagina });

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      logger.error('Erro ao buscar contratos da PNCP', error);
      res.status(500).json({ success: false, error: 'Erro na coleta da PNCP' });
    }
  }

  /**
   * GET /api/contracts/fetch/status
   * Retorna o progresso atual da coleta
   */
  async getFetchStatus(req: Request, res: Response) {
    const status = ContractImportService.getStatus();
    res.json({
      success: true,
      data: status,
    });
  }

  /**
   * POST /api/contracts/fetch/cancel
   * Cancela a coleta em curso
   */
  async cancelFetch(req: Request, res: Response) {
    ContractImportService.cancelar();
    res.json({ success: true, message: 'Solicitação de cancelamento enviada' });
  }

  /**
   * GET /api/contracts/:id
   * Detalhes de um contrato
   */
  async getById(req: Request, res: Response) {
    const { id } = req.params;

    try {
      const contract = await prisma.contract.findUnique({
        where: { id },
        include: { files: true },
      });

      if (!contract) {
        return res.status(404).json({ success: false, error: 'Contrato não encontrado' });
      }

      res.json({ success: true, data: contract });
    } catch (error) {
      logger.error(`Erro ao buscar contrato ${id}`, error);
      res.status(500).json({ success: false, error: 'Erro ao buscar contrato' });
    }
  }

  /**
   * GET /api/contracts/:id/files
   * Lista arquivos de um contrato
   */
  async listFiles(req: Request, res: Response) {
    const { id } = req.params;

    try {
      const files = await prisma.contractFile.findMany({
        where: { contractId: id },
        orderBy: { createdAt: 'desc' },
      });

      res.json({ success: true, data: files });
    } catch (error) {
      logger.error(`Erro ao listar arquivos do contrato ${id}`, error);
      res.status(500).json({ success: false, error: 'Erro ao listar arquivos' });
    }
  }
}
