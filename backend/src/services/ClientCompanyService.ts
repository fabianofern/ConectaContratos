import { PrismaClient, ClientCompany } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreateClientCompanyDTO {
  userId: string;
  nome: string;
  email: string;
  whatsapp?: string;
  produtosInteresse: string[];
  anotacoes?: string;
}

export interface UpdateClientCompanyDTO {
  nome?: string;
  email?: string;
  whatsapp?: string;
  produtosInteresse?: string[];
  anotacoes?: string;
  ativo?: boolean;
}

export interface ClientCompanyFilters {
  search?: string;
  produto?: string;
  status?: 'ativo' | 'inativo' | 'todos';
}

export class ClientCompanyService {
  
  async createClientCompany(data: CreateClientCompanyDTO): Promise<ClientCompany> {
    const existing = await prisma.clientCompany.findFirst({
      where: {
        userId: data.userId,
        nome: data.nome
      }
    });

    if (existing) {
      throw new Error('Cliente com este nome já existe para este usuário.');
    }

    return prisma.clientCompany.create({
      data
    });
  }

  async updateClientCompany(id: string, userId: string, data: UpdateClientCompanyDTO): Promise<ClientCompany> {
    const client = await prisma.clientCompany.findUnique({
      where: { id }
    });

    if (!client || client.userId !== userId) {
      throw new Error('Cliente não encontrado.');
    }

    if (data.nome && data.nome !== client.nome) {
      const existing = await prisma.clientCompany.findFirst({
        where: {
          userId,
          nome: data.nome
        }
      });
      if (existing) {
        throw new Error('Cliente com este nome já existe para este usuário.');
      }
    }

    return prisma.clientCompany.update({
      where: { id },
      data
    });
  }

  async softDelete(id: string, userId: string): Promise<ClientCompany> {
    const client = await prisma.clientCompany.findUnique({
      where: { id }
    });

    if (!client || client.userId !== userId) {
      throw new Error('Cliente não encontrado.');
    }

    return prisma.clientCompany.update({
      where: { id },
      data: { ativo: false }
    });
  }

  async listClientCompanies(userId: string, filters: ClientCompanyFilters = {}): Promise<ClientCompany[]> {
    const where: any = { userId };

    if (filters.status === 'ativo' || !filters.status) {
      where.ativo = true;
    } else if (filters.status === 'inativo') {
      where.ativo = false;
    }

    if (filters.search) {
      where.nome = { contains: filters.search, mode: 'insensitive' };
    }

    if (filters.produto) {
      where.produtosInteresse = { has: filters.produto };
    }

    return prisma.clientCompany.findMany({
      where,
      orderBy: { nome: 'asc' }
    });
  }

  async getClientCompanyById(id: string, userId: string): Promise<ClientCompany> {
    const client = await prisma.clientCompany.findUnique({
      where: { id }
    });

    if (!client || client.userId !== userId) {
      throw new Error('Cliente não encontrado.');
    }

    return client;
  }
}
