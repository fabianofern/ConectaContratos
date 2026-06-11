import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ColetaService } from '../ColetaService';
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
