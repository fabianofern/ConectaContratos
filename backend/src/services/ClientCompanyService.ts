import { PrismaClient, ClientCompany } from '@prisma/client';

const prisma = new PrismaClient();

export class ClientCompanyService {
  async addClientCompany(userId: string, data: {
    nome: string;
    email: string;
    whatsapp?: string;
    produtosInteresse: string[];
  }): Promise<ClientCompany> {
    return await prisma.clientCompany.create({
      data: {
        userId,
        nome: data.nome,
        email: data.email,
        whatsapp: data.whatsapp,
        produtosInteresse: data.produtosInteresse,
      }
    });
  }

  async listClientCompanies(userId: string): Promise<ClientCompany[]> {
    return await prisma.clientCompany.findMany({
      where: { userId },
      orderBy: { nome: 'asc' }
    });
  }

  async updateClientCompany(userId: string, companyId: string, data: {
    nome?: string;
    email?: string;
    whatsapp?: string;
    produtosInteresse?: string[];
    ativo?: boolean;
  }): Promise<ClientCompany> {
    const company = await prisma.clientCompany.findUnique({
      where: { id: companyId }
    });

    if (!company || company.userId !== userId) {
      throw new Error('Empresa cliente não encontrada.');
    }

    return await prisma.clientCompany.update({
      where: { id: companyId },
      data
    });
  }

  async deleteClientCompany(userId: string, companyId: string): Promise<void> {
    const company = await prisma.clientCompany.findUnique({
      where: { id: companyId }
    });

    if (!company || company.userId !== userId) {
      throw new Error('Empresa cliente não encontrada.');
    }

    await prisma.clientCompany.delete({
      where: { id: companyId }
    });
  }
}
