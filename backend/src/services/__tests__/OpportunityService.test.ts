import { describe, it, expect, vi, beforeEach } from 'vitest';
import { OpportunityService } from '../OpportunityService';
import { PrismaClient } from '@prisma/client';

// Mock do prisma
const { mPrismaClient } = vi.hoisted(() => {
  return {
    mPrismaClient: {
      opportunity: {
        findFirst: vi.fn(),
        create: vi.fn(),
        findMany: vi.fn(),
        findUnique: vi.fn(),
        update: vi.fn()
      }
    }
  };
});

vi.mock('@prisma/client', () => {
  return { 
    PrismaClient: class {
      opportunity = mPrismaClient.opportunity;
    },
    OpportunityStatus: {
      NOVA: 'NOVA',
      EM_CONTATO: 'EM_CONTATO',
      EM_NEGOCIACAO: 'EM_NEGOCIACAO',
      GANHOU: 'GANHOU',
      PERDEU: 'PERDEU',
      ARQUIVADA: 'ARQUIVADA'
    }
  };
});

describe('OpportunityService', () => {
  let service: OpportunityService;
  let prisma: any;

  beforeEach(() => {
    vi.clearAllMocks();
    prisma = new PrismaClient();
    service = new OpportunityService();
  });

  describe('createOpportunity', () => {
    it('deve criar uma oportunidade se o contrato nao existir para o usuario', async () => {
      const inputData = {
        userId: 'user1',
        contractId: 'contract1',
        numeroControlePNCP: '123',
        empresa: 'Empresa Teste',
        cnpj: '00000000000100',
        valorGlobal: 1000,
        produto: 'Produto Teste',
        valorEstimado: 100
      };

      prisma.opportunity.findFirst.mockResolvedValue(null);
      prisma.opportunity.create.mockResolvedValue({ id: 'opp1', ...inputData, estado: 'NOVA' });

      const result = await service.createOpportunity(inputData);

      expect(prisma.opportunity.findFirst).toHaveBeenCalledWith({
        where: { contractId: 'contract1', userId: 'user1' }
      });
      expect(prisma.opportunity.create).toHaveBeenCalled();
      expect(result.id).toBe('opp1');
      expect(result.estado).toBe('NOVA');
    });

    it('deve lançar erro se o contrato ja estiver salvo como oportunidade', async () => {
      const inputData = {
        userId: 'user1',
        contractId: 'contract1',
        numeroControlePNCP: '123',
        empresa: 'Empresa Teste',
        cnpj: '00000000000100',
        valorGlobal: 1000,
        produto: 'Produto Teste',
        valorEstimado: 100
      };

      prisma.opportunity.findFirst.mockResolvedValue({ id: 'opp_existente' });

      await expect(service.createOpportunity(inputData)).rejects.toThrow('Contrato já salvo como oportunidade por este usuário.');
      expect(prisma.opportunity.create).not.toHaveBeenCalled();
    });
  });

  describe('updateStatus', () => {
    it('deve atualizar o estado da oportunidade', async () => {
      prisma.opportunity.findUnique.mockResolvedValue({ id: 'opp1', userId: 'user1' });
      prisma.opportunity.update.mockResolvedValue({ id: 'opp1', estado: 'EM_NEGOCIACAO' });

      const result = await service.updateStatus('opp1', 'user1', 'EM_NEGOCIACAO');

      expect(prisma.opportunity.update).toHaveBeenCalledWith({
        where: { id: 'opp1' },
        data: { estado: 'EM_NEGOCIACAO' }
      });
      expect(result.estado).toBe('EM_NEGOCIACAO');
    });

    it('deve lançar erro se a oportunidade nao for encontrada', async () => {
      prisma.opportunity.findUnique.mockResolvedValue(null);

      await expect(service.updateStatus('opp1', 'user1', 'GANHOU')).rejects.toThrow('Oportunidade não encontrada.');
    });
  });
});
