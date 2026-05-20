import { PrismaClient, Contact, ContactType, ContactResult, OpportunityStatus } from '@prisma/client';

const prisma = new PrismaClient();

export class ContactService {
  async addContact(userId: string, opportunityId: string, data: {
    tipo: ContactType;
    data: Date;
    resumo: string;
    resultado: ContactResult;
    proximoLembrete?: Date;
    lembreteDescricao?: string;
  }): Promise<Contact> {
    // Validate opportunity belongs to user
    const opp = await prisma.opportunity.findFirst({
      where: { id: opportunityId, userId }
    });

    if (!opp) {
      throw new Error('Oportunidade não encontrada ou não pertence ao usuário.');
    }

    // Use transaction to add contact and update opportunity status/reminders if needed
    return await prisma.$transaction(async (tx) => {
      const contact = await tx.contact.create({
        data: {
          opportunityId,
          tipo: data.tipo,
          data: data.data,
          resumo: data.resumo,
          resultado: data.resultado,
          proximoLembrete: data.proximoLembrete,
          lembreteDescricao: data.lembreteDescricao,
        }
      });

      // Se resultado for INTERESSADO_PROPOSTA, sugere mover para EM_NEGOCIACAO se ainda estiver em NOVA ou EM_CONTATO
      if (data.resultado === 'INTERESSADO_PROPOSTA' && ['NOVA', 'EM_CONTATO'].includes(opp.estado)) {
        await tx.opportunity.update({
          where: { id: opportunityId },
          data: { estado: 'EM_NEGOCIACAO' }
        });
      }

      // Se resultado for NAO_INTERESSADO, sugere mover para PERDEU
      if (data.resultado === 'NAO_INTERESSADO' && opp.estado !== 'PERDEU') {
        await tx.opportunity.update({
          where: { id: opportunityId },
          data: { estado: 'PERDEU', motivoPerda: 'Não interessado registrado no contato.' }
        });
      }

      // Update to EM_CONTATO if it's NOVA
      if (opp.estado === 'NOVA' && data.resultado !== 'INTERESSADO_PROPOSTA' && data.resultado !== 'NAO_INTERESSADO') {
        await tx.opportunity.update({
          where: { id: opportunityId },
          data: { estado: 'EM_CONTATO' }
        });
      }

      // If a reminder was passed with the contact, create it in Reminder table
      if (data.proximoLembrete && data.lembreteDescricao) {
        await tx.reminder.create({
          data: {
            opportunityId,
            dataHora: data.proximoLembrete,
            descricao: data.lembreteDescricao
          }
        });
      }

      return contact;
    });
  }

  async listContacts(userId: string, opportunityId: string): Promise<Contact[]> {
    const opp = await prisma.opportunity.findFirst({
      where: { id: opportunityId, userId }
    });

    if (!opp) {
      throw new Error('Oportunidade não encontrada.');
    }

    return await prisma.contact.findMany({
      where: { opportunityId },
      orderBy: { data: 'desc' }
    });
  }
}
