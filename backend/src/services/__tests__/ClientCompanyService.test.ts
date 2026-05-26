import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ClientCompanyService } from '../ClientCompanyService';
import { PrismaClient } from '@prisma/client';

const { mPrismaClient } = vi.hoisted(() => {
  return {
    mPrismaClient: {
      clientCompany: {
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
      clientCompany = mPrismaClient.clientCompany;
    }
  };
});

describe('ClientCompanyService', () => {
  let service: ClientCompanyService;
  let prisma: any;

  beforeEach(() => {
    vi.clearAllMocks();
    prisma = new PrismaClient();
    service = new ClientCompanyService();
  });

  describe('createClientCompany', () => {
    it('deve criar um cliente se não existir com mesmo nome para o usuário', async () => {
      const inputData = {
        userId: 'user1',
        nome: 'Cliente Teste',
        email: 'teste@email.com',
        produtosInteresse: ['produto1']
      };

      prisma.clientCompany.findFirst.mockResolvedValue(null);
      prisma.clientCompany.create.mockResolvedValue({ id: 'client1', ...inputData, ativo: true });

      const result = await service.createClientCompany(inputData);

      expect(prisma.clientCompany.findFirst).toHaveBeenCalledWith({
        where: { userId: 'user1', nome: 'Cliente Teste' }
      });
      expect(prisma.clientCompany.create).toHaveBeenCalledWith({
        data: inputData
      });
      expect(result.id).toBe('client1');
    });

    it('deve lançar erro se o nome do cliente já existir para o usuário', async () => {
      const inputData = {
        userId: 'user1',
        nome: 'Cliente Existente',
        email: 'teste@email.com',
        produtosInteresse: ['produto1']
      };

      prisma.clientCompany.findFirst.mockResolvedValue({ id: 'client_existente' });

      await expect(service.createClientCompany(inputData)).rejects.toThrow('Cliente com este nome já existe para este usuário.');
      expect(prisma.clientCompany.create).not.toHaveBeenCalled();
    });
  });

  describe('updateClientCompany', () => {
    it('deve atualizar o cliente', async () => {
      prisma.clientCompany.findUnique.mockResolvedValue({ id: 'client1', userId: 'user1', nome: 'Antigo Nome' });
      prisma.clientCompany.findFirst.mockResolvedValue(null); // nome disponivel
      prisma.clientCompany.update.mockResolvedValue({ id: 'client1', userId: 'user1', nome: 'Novo Nome' });

      const result = await service.updateClientCompany('client1', 'user1', { nome: 'Novo Nome' });

      expect(prisma.clientCompany.update).toHaveBeenCalledWith({
        where: { id: 'client1' },
        data: { nome: 'Novo Nome' }
      });
      expect(result.nome).toBe('Novo Nome');
    });

    it('deve lançar erro se o novo nome ja existir para outro cliente do mesmo usuario', async () => {
      prisma.clientCompany.findUnique.mockResolvedValue({ id: 'client1', userId: 'user1', nome: 'Antigo Nome' });
      prisma.clientCompany.findFirst.mockResolvedValue({ id: 'client2', userId: 'user1', nome: 'Novo Nome' });

      await expect(service.updateClientCompany('client1', 'user1', { nome: 'Novo Nome' })).rejects.toThrow('Cliente com este nome já existe para este usuário.');
    });
  });

  describe('softDelete', () => {
    it('deve inativar o cliente', async () => {
      prisma.clientCompany.findUnique.mockResolvedValue({ id: 'client1', userId: 'user1' });
      prisma.clientCompany.update.mockResolvedValue({ id: 'client1', ativo: false });

      const result = await service.softDelete('client1', 'user1');

      expect(prisma.clientCompany.update).toHaveBeenCalledWith({
        where: { id: 'client1' },
        data: { ativo: false }
      });
      expect(result.ativo).toBe(false);
    });
  });
  
  describe('listClientCompanies', () => {
    it('deve listar clientes filtrando por produto', async () => {
      prisma.clientCompany.findMany.mockResolvedValue([{ id: 'c1' }]);
      await service.listClientCompanies('user1', { produto: 'prodA' });
      
      expect(prisma.clientCompany.findMany).toHaveBeenCalledWith(expect.objectContaining({
        where: expect.objectContaining({
          userId: 'user1',
          produtosInteresse: { has: 'prodA' }
        })
      }));
    });
    
    it('deve listar clientes filtrando por busca de nome case-insensitive', async () => {
      prisma.clientCompany.findMany.mockResolvedValue([{ id: 'c1' }]);
      await service.listClientCompanies('user1', { search: 'teste' });
      
      expect(prisma.clientCompany.findMany).toHaveBeenCalledWith(expect.objectContaining({
        where: expect.objectContaining({
          userId: 'user1',
          nome: { contains: 'teste', mode: 'insensitive' }
        })
      }));
    });
  });
});
