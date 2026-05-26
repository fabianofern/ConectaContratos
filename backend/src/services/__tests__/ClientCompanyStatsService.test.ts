import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ClientCompanyStatsService } from '../ClientCompanyStatsService';
import { PrismaClient } from '@prisma/client';

const { mPrismaClient } = vi.hoisted(() => {
  return {
    mPrismaClient: {
      opportunity: {
        count: vi.fn(),
      },
      clientCompany: {
        findUnique: vi.fn(),
      }
    }
  };
});

vi.mock('@prisma/client', () => {
  return { 
    PrismaClient: class {
      opportunity = mPrismaClient.opportunity;
      clientCompany = mPrismaClient.clientCompany;
    }
  };
});

describe('ClientCompanyStatsService', () => {
  let service: ClientCompanyStatsService;
  let prisma: any;

  beforeEach(() => {
    vi.clearAllMocks();
    prisma = new PrismaClient();
    service = new ClientCompanyStatsService();
  });

  describe('getStats', () => {
    it('deve retornar contagem de oportunidades para um cliente', async () => {
      prisma.clientCompany.findUnique.mockResolvedValue({ id: 'c1', userId: 'user1' });
      prisma.opportunity.count.mockResolvedValue(15);

      const stats = await service.getStats('c1', 'user1');

      expect(prisma.clientCompany.findUnique).toHaveBeenCalledWith({ where: { id: 'c1' } });
      expect(prisma.opportunity.count).toHaveBeenCalledWith({
        where: { clientCompanyId: 'c1' }
      });
      expect(stats.totalOportunidades).toBe(15);
      expect(stats.totalAutomacoes).toBe(0); // TODO: Quando tiver configs
    });

    it('deve lançar erro se o cliente não for encontrado ou não pertencer ao usuário', async () => {
      prisma.clientCompany.findUnique.mockResolvedValue(null);

      await expect(service.getStats('c1', 'user1')).rejects.toThrow('Cliente não encontrado.');
    });
  });
});
