import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface ClientCompanyStats {
  totalOportunidades: number;
  totalAutomacoes: number;
}

export class ClientCompanyStatsService {
  async getStats(clientCompanyId: string, userId: string): Promise<ClientCompanyStats> {
    const client = await prisma.clientCompany.findUnique({
      where: { id: clientCompanyId }
    });

    if (!client || client.userId !== userId) {
      throw new Error('Cliente não encontrado.');
    }

    const totalOportunidades = await prisma.opportunity.count({
      where: { clientCompanyId }
    });

    // TODO: implement automation count when AutomationConfig exists
    const totalAutomacoes = 0;

    return {
      totalOportunidades,
      totalAutomacoes
    };
  }
}
