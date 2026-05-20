import { PrismaClient, OpportunityStatus } from '@prisma/client';

const prisma = new PrismaClient();

export class DashboardService {
  async getStats(userId: string) {
    const opps = await prisma.opportunity.findMany({
      where: { userId }
    });

    const total = opps.length;
    const emAbertoOpps = opps.filter(o => ['NOVA', 'EM_CONTATO', 'EM_NEGOCIACAO'].includes(o.estado));
    const convertidasOpps = opps.filter(o => o.estado === 'GANHOU');
    const perdidasOpps = opps.filter(o => o.estado === 'PERDEU');

    return {
      total: {
        count: total,
        value: opps.reduce((acc, curr) => acc + Number(curr.valorEstimado), 0)
      },
      emAberto: {
        count: emAbertoOpps.length,
        value: emAbertoOpps.reduce((acc, curr) => acc + Number(curr.valorEstimado), 0)
      },
      convertidas: {
        count: convertidasOpps.length,
        value: convertidasOpps.reduce((acc, curr) => acc + Number(curr.valorFechado || curr.valorEstimado), 0) // usa valor fechado se tiver
      },
      perdidas: {
        count: perdidasOpps.length,
        value: perdidasOpps.reduce((acc, curr) => acc + Number(curr.valorEstimado), 0)
      }
    };
  }

  async getPipeline(userId: string) {
    const counts = await prisma.opportunity.groupBy({
      by: ['estado'],
      where: { userId },
      _count: true
    });

    // format into a mapping
    const result = {
      NOVA: 0,
      EM_CONTATO: 0,
      EM_NEGOCIACAO: 0,
      GANHOU: 0,
      PERDEU: 0,
      ARQUIVADA: 0
    };

    counts.forEach(c => {
      result[c.estado] = c._count;
    });

    return result;
  }

  async getTodayReminders(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    // Get overdue or due today
    return await prisma.reminder.findMany({
      where: {
        opportunity: { userId },
        concluido: false,
        dataHora: {
          lte: endOfToday
        }
      },
      include: {
        opportunity: {
          select: {
            empresa: true,
            produto: true,
            id: true
          }
        }
      },
      orderBy: { dataHora: 'asc' }
    });
  }

  async getLatestOpportunities(userId: string) {
    return await prisma.opportunity.findMany({
      where: { userId },
      orderBy: { dataCriacao: 'desc' },
      take: 5
    });
  }
}
