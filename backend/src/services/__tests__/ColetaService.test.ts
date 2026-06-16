import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ColetaService } from '../ColetaService';
import { ContractImportService } from '../ContractImportService';
import prisma from '../../config/database';

// Mock do prisma
vi.mock('../../config/database', () => {
  return {
    default: {
      contract: {
        findMany: vi.fn(),
        deleteMany: vi.fn(),
      },
      coletaSchedule: {
        create: vi.fn(),
        update: vi.fn(),
      },
      coletaDiaria: {
        upsert: vi.fn(),
      },
      messageConfig: {
        findMany: vi.fn().mockResolvedValue([]),
      },
    },
  };
});

// Mock do logger
vi.mock('../../utils/logger', () => ({
  logger: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
    success: vi.fn(),
  },
}));

// Mock do ContractImportService
vi.mock('../ContractImportService', () => ({
  ContractImportService: {
    importarContratos: vi.fn(),
    getIsCancelled: vi.fn().mockReturnValue(false),
  },
}));

// Mock do LogService
vi.mock('../LogService', () => ({
  LogService: {
    logError: vi.fn(),
  },
}));

describe('ColetaService - executarColetaDiaria', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('deve registrar sucesso com contadores corretos quando houver novos contratos', async () => {
    const mockSchedule = { id: 'schedule-abc' };
    vi.mocked(prisma.coletaSchedule.create).mockResolvedValue(mockSchedule as any);
    vi.mocked(ContractImportService.importarContratos).mockResolvedValue({
      inseridos: 10,
      duplicados: 5,
      erro: 0,
      totalPaginas: 2,
      paginaAtual: 2,
      totalRegistros: 15,
    });

    // Mock do delay para passar rápido
    vi.spyOn(ColetaService as any, 'baixarPdfsDosNovosContratos').mockResolvedValue(undefined);

    await ColetaService.executarColetaDiaria();

    expect(prisma.coletaSchedule.create).toHaveBeenCalled();
    expect(ContractImportService.importarContratos).toHaveBeenCalled();
    
    // Deve atualizar o schedule com as estatísticas completas
    expect(prisma.coletaSchedule.update).toHaveBeenCalledWith({
      where: { id: mockSchedule.id },
      data: expect.objectContaining({
        status: 'COMPLETED',
        contratosInseridos: 10,
        totalRegistros: 15,
        totalPaginas: 2,
        paginasProcessadas: 2,
      }),
    });

    // Deve atualizar ColetaDiaria sem erro
    expect(prisma.coletaDiaria.upsert).toHaveBeenCalledWith({
      where: expect.any(Object),
      update: expect.objectContaining({
        contratosColetados: 10,
        status: 'SUCESSO',
        erro: null,
      }),
      create: expect.any(Object),
    });
  });

  it('deve registrar "Não há dados novos" quando novos contratos inseridos for 0', async () => {
    const mockSchedule = { id: 'schedule-xyz' };
    vi.mocked(prisma.coletaSchedule.create).mockResolvedValue(mockSchedule as any);
    vi.mocked(ContractImportService.importarContratos).mockResolvedValue({
      inseridos: 0,
      duplicados: 5,
      erro: 0,
      totalPaginas: 1,
      paginaAtual: 1,
      totalRegistros: 5,
    });

    vi.spyOn(ColetaService as any, 'baixarPdfsDosNovosContratos').mockResolvedValue(undefined);

    await ColetaService.executarColetaDiaria();

    // Deve gravar "Não há dados novos" no errorMessage do Schedule
    expect(prisma.coletaSchedule.update).toHaveBeenCalledWith({
      where: { id: mockSchedule.id },
      data: expect.objectContaining({
        status: 'COMPLETED',
        contratosInseridos: 0,
        errorMessage: 'Não há dados novos',
      }),
    });

    // Deve gravar "Não há dados novos" no erro de ColetaDiaria
    expect(prisma.coletaDiaria.upsert).toHaveBeenCalledWith({
      where: expect.any(Object),
      update: expect.objectContaining({
        contratosColetados: 0,
        status: 'SUCESSO',
        erro: 'Não há dados novos',
      }),
      create: expect.any(Object),
    });
  });
});

describe('ColetaService - limparContratosVencidos', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('deve excluir contratos vencidos elegiveis do banco de dados', async () => {
    // Simula que encontrou 2 contratos vencidos elegíveis
    vi.mocked(prisma.contract.findMany).mockResolvedValue([
      { id: 'contrato-vencido-1' },
      { id: 'contrato-vencido-2' },
    ] as any);

    vi.mocked(prisma.contract.deleteMany).mockResolvedValue({ count: 2 } as any);

    const result = await ColetaService.limparContratosVencidos();

    expect(prisma.contract.findMany).toHaveBeenCalledTimes(1);
    expect(prisma.contract.deleteMany).toHaveBeenCalledWith({
      where: {
        id: {
          in: ['contrato-vencido-1', 'contrato-vencido-2']
        }
      }
    });
    expect(result.excluidos).toBe(2);
  });

  it('deve retornar 0 se nao houver nenhum contrato vencido elegivel', async () => {
    vi.mocked(prisma.contract.findMany).mockResolvedValue([]);

    const result = await ColetaService.limparContratosVencidos();

    expect(prisma.contract.findMany).toHaveBeenCalledTimes(1);
    expect(prisma.contract.deleteMany).not.toHaveBeenCalled();
    expect(result.excluidos).toBe(0);
  });
});
