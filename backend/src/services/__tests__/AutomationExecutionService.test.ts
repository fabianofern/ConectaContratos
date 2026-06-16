import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AutomationExecutionService } from '../AutomationExecutionService';
import prisma from '../../config/database';

vi.mock('../../config/database', () => {
  return {
    default: {
      automationConfig: {
        findUnique: vi.fn(),
        update: vi.fn(),
      },
      coletaDiaria: {
        findUnique: vi.fn(),
      },
      automationLog: {
        create: vi.fn(),
        update: vi.fn(),
        findUnique: vi.fn(),
      },
      contract: {
        findMany: vi.fn(),
        update: vi.fn(),
      },
      opportunity: {
        findFirst: vi.fn(),
        create: vi.fn(),
      },
      keyword: {
        findMany: vi.fn(),
      },
      contractFile: {
        findMany: vi.fn(),
        update: vi.fn(),
      },
    },
  };
});

// Mock dependencies
vi.mock('../ColetaService', () => {
  return {
    ColetaService: {
      baixarPdfsDosNovosContratos: vi.fn().mockResolvedValue(undefined),
    },
  };
});

vi.mock('../PdfService', () => {
  return {
    PdfService: {
      extractText: vi.fn().mockResolvedValue({ text: 'termo de licitação teste' }),
    },
  };
});

describe('AutomationExecutionService', () => {
  let service: AutomationExecutionService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new AutomationExecutionService();
  });

  describe('processPhases - Coleta Diária Validation', () => {
    it('deve abortar e registrar FALHA se a coleta diária de hoje não existir', async () => {
      const configId = 'config-1';
      const userId = 'user-1';
      const logId = 'log-1';

      // Setup activeExecutions in memory mimic
      const activeExec = {
        isCanceled: false,
        phase: 1,
        progress: 0,
        details: [],
      };
      // Inject to service in-memory map by starting execution first
      vi.mocked(prisma.automationConfig.findUnique).mockResolvedValue({
        id: configId,
        userId,
        nome: 'Automação Teste',
      } as any);

      vi.mocked(prisma.automationLog.create).mockResolvedValue({
        id: logId,
        status: 'EM_ANDAMENTO',
      } as any);

      await service.startExecution(configId, userId);

      // Mock da ColetaDiaria inexistente
      vi.mocked(prisma.coletaDiaria.findUnique).mockResolvedValue(null);

      // Executa o processamento
      await service.processPhases(configId, userId, logId);

      // Valida se atualizou o log com status FALHA
      expect(prisma.automationLog.update).toHaveBeenCalledWith({
        where: { id: logId },
        data: expect.objectContaining({
          status: 'FALHA',
          mensagemErro: expect.stringContaining('não foi realizada ou falhou'),
        }),
      });
    });

    it('deve abortar e registrar FALHA se a coleta diária existir mas status não for SUCESSO', async () => {
      const configId = 'config-1';
      const userId = 'user-1';
      const logId = 'log-1';

      vi.mocked(prisma.automationConfig.findUnique).mockResolvedValue({
        id: configId,
        userId,
        nome: 'Automação Teste',
      } as any);

      vi.mocked(prisma.automationLog.create).mockResolvedValue({
        id: logId,
        status: 'EM_ANDAMENTO',
      } as any);

      await service.startExecution(configId, userId);

      // Mock da ColetaDiaria falha
      vi.mocked(prisma.coletaDiaria.findUnique).mockResolvedValue({
        id: 'coleta-1',
        status: 'FALHA',
        contratosColetados: 0,
      } as any);

      await service.processPhases(configId, userId, logId);

      expect(prisma.automationLog.update).toHaveBeenCalledWith({
        where: { id: logId },
        data: expect.objectContaining({
          status: 'FALHA',
          mensagemErro: expect.stringContaining('não foi realizada ou falhou'),
        }),
      });
    });

    it('deve executar com sucesso se a coleta diária estiver concluída', async () => {
      const configId = 'config-1';
      const userId = 'user-1';
      const logId = 'log-1';

      vi.mocked(prisma.automationConfig.findUnique).mockResolvedValue({
        id: configId,
        userId,
        clientCompanyId: 'client-1',
        nome: 'Automação Teste',
        filtroUF: 'SP',
        filtroPalavrasChave: ['keyword-1'],
        maxOportunidades: 5,
        ignorarAnalisados: false,
        thresholdTermos: 1,
        criarSePalavraDireta: true,
      } as any);

      vi.mocked(prisma.automationLog.create).mockResolvedValue({
        id: logId,
        status: 'EM_ANDAMENTO',
      } as any);

      await service.startExecution(configId, userId);

      // Mock da ColetaDiaria concluída com sucesso
      vi.mocked(prisma.coletaDiaria.findUnique).mockResolvedValue({
        id: 'coleta-1',
        status: 'SUCESSO',
        contratosColetados: 10,
      } as any);

      // Mock de nenhum contrato filtrado encontrado para simplificar execução rápida
      vi.mocked(prisma.contract.findMany).mockResolvedValue([]);

      await service.processPhases(configId, userId, logId);

      // Deve buscar os contratos com dataPublicacaoPncp no período de ontem
      expect(prisma.contract.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            dataPublicacaoPncp: expect.objectContaining({
              gte: expect.any(Date),
              lte: expect.any(Date),
            }),
          }),
        })
      );

      // Garante que a data inicial buscada seja ontem (data 1 dia anterior à data atual)
      const callArgs = vi.mocked(prisma.contract.findMany).mock.calls[0][0] as any;
      const gteDate = callArgs.where.dataPublicacaoPncp.gte as Date;
      const lteDate = callArgs.where.dataPublicacaoPncp.lte as Date;
      
      const hoje = new Date();
      const ontem = new Date();
      ontem.setDate(hoje.getDate() - 1);
      
      expect(gteDate.getDate()).toBe(ontem.getDate());
      expect(lteDate.getDate()).toBe(ontem.getDate());

      // Deve atualizar status do log para SUCESSO
      expect(prisma.automationLog.update).toHaveBeenCalledWith({
        where: { id: logId },
        data: expect.objectContaining({
          status: 'SUCESSO',
        }),
      });
    });
  });
});
