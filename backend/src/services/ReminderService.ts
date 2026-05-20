import { PrismaClient, Reminder } from '@prisma/client';

const prisma = new PrismaClient();

export class ReminderService {
  async addReminder(userId: string, opportunityId: string, data: {
    dataHora: Date;
    descricao: string;
  }): Promise<Reminder> {
    const opp = await prisma.opportunity.findFirst({
      where: { id: opportunityId, userId }
    });

    if (!opp) {
      throw new Error('Oportunidade não encontrada.');
    }

    return await prisma.reminder.create({
      data: {
        opportunityId,
        dataHora: data.dataHora,
        descricao: data.descricao
      }
    });
  }

  async listReminders(userId: string): Promise<Reminder[]> {
    return await prisma.reminder.findMany({
      where: {
        opportunity: {
          userId
        }
      },
      include: {
        opportunity: true
      },
      orderBy: {
        dataHora: 'asc'
      }
    });
  }

  async markAsCompleted(userId: string, reminderId: string): Promise<Reminder> {
    const reminder = await prisma.reminder.findUnique({
      where: { id: reminderId },
      include: { opportunity: true }
    });

    if (!reminder || reminder.opportunity.userId !== userId) {
      throw new Error('Lembrete não encontrado.');
    }

    return await prisma.reminder.update({
      where: { id: reminderId },
      data: { concluido: true }
    });
  }

  async deleteReminder(userId: string, reminderId: string): Promise<void> {
    const reminder = await prisma.reminder.findUnique({
      where: { id: reminderId },
      include: { opportunity: true }
    });

    if (!reminder || reminder.opportunity.userId !== userId) {
      throw new Error('Lembrete não encontrado.');
    }

    await prisma.reminder.delete({
      where: { id: reminderId }
    });
  }
}
