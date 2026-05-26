import prisma from '../config/database';

export class AutomationLogService {
  async listLogs(configId?: string, limit: number = 50) {
    return prisma.automationLog.findMany({
      where: configId ? { configId } : undefined,
      include: {
        config: {
          select: {
            nome: true,
            userId: true,
            clientCompany: {
              select: { nome: true }
            }
          }
        }
      },
      orderBy: { inicioExecucao: 'desc' },
      take: limit,
    });
  }

  async getLogById(id: string) {
    return prisma.automationLog.findUnique({
      where: { id },
      include: {
        config: {
          select: {
            nome: true,
            userId: true,
          }
        },
        opportunities: true, // Show opportunities created
      }
    });
  }
}
