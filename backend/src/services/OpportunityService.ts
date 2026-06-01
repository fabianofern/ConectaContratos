import { PrismaClient, OpportunityStatus, Opportunity, Prisma } from '@prisma/client';

export type OpportunityWithRelations = Prisma.OpportunityGetPayload<{
  include: { contatos: true; lembretes: true };
}>;


const prisma = new PrismaClient();

export class OpportunityService {
  /**
   * Cria uma nova oportunidade (anti-duplicata por usuário e contrato)
   */
  async createOpportunity(data: {
    userId: string;
    contractId: string;
    numeroControlePNCP: string;
    empresa: string;
    cnpj: string;
    valorGlobal: number;
    objeto?: string;
    produto: string;
    valorEstimado: number;
    anotacoes?: string;
    clientCompanyId?: string;
  }): Promise<Opportunity> {
    // Regra: Um contrato só pode ser salvo como oportunidade UMA VEZ por usuário.
    const existing = await prisma.opportunity.findFirst({
      where: {
        userId: data.userId,
        contractId: data.contractId,
      },
    });

    if (existing) {
      throw new Error('Contrato já salvo como oportunidade por este usuário.');
    }

    return await prisma.opportunity.create({
      data: {
        userId: data.userId,
        contractId: data.contractId,
        numeroControlePNCP: data.numeroControlePNCP,
        empresa: data.empresa,
        cnpj: data.cnpj,
        valorGlobal: data.valorGlobal,
        objeto: data.objeto,
        produto: data.produto,
        valorEstimado: data.valorEstimado,
        anotacoes: data.anotacoes,
        clientCompanyId: data.clientCompanyId,
        estado: OpportunityStatus.NOVA,
      },
    });
  }

  /**
   * Lista oportunidades de um usuário com filtros opcionais
   */
  async listOpportunities(userId: string, filters?: {
    status?: OpportunityStatus[];
    excludeStatus?: OpportunityStatus[];
  }): Promise<OpportunityWithRelations[]> {
    let whereClause: any = { userId };

    if (filters?.status && filters.status.length > 0) {
      whereClause.estado = { in: filters.status };
    } else if (filters?.excludeStatus && filters.excludeStatus.length > 0) {
      whereClause.estado = { notIn: filters.excludeStatus };
    }

    return await prisma.opportunity.findMany({
      where: whereClause,
      include: {
        contatos: {
          orderBy: { data: 'desc' },
          take: 3,
        },
        lembretes: {
          where: { concluido: false },
          orderBy: { dataHora: 'asc' },
          take: 1,
        },
        clientCompany: true,
      },
      orderBy: [
        { dataCriacao: 'desc' }
      ]
    });
  }

  /**
   * Detalhes de uma oportunidade
   */
  async getOpportunity(id: string, userId: string): Promise<OpportunityWithRelations | null> {
    return await prisma.opportunity.findFirst({
      where: { id, userId },
      include: {
        contatos: { orderBy: { data: 'desc' } },
        lembretes: { orderBy: { dataHora: 'asc' } },
        clientCompany: true,
      }
    });
  }

  /**
   * Verifica se contrato já é oportunidade
   */
  async checkExists(contractId: string, userId: string): Promise<boolean> {
    const count = await prisma.opportunity.count({
      where: { contractId, userId }
    });
    return count > 0;
  }

  /**
   * Atualizar status (Mover de estado)
   */
  async updateStatus(id: string, userId: string, estado: OpportunityStatus, motivoPerda?: string, comissaoNota?: string, valorFechado?: number): Promise<Opportunity> {
    // Validate state transitions here if strict rules are needed
    
    let updateData: any = { estado };

    if (estado === OpportunityStatus.PERDEU && motivoPerda) {
      updateData.motivoPerda = motivoPerda;
    }
    if (estado === OpportunityStatus.GANHOU) {
      if (comissaoNota) updateData.comissaoNota = comissaoNota;
      if (valorFechado) updateData.valorFechado = valorFechado;
      updateData.dataFechamento = new Date();
    }
    if (estado === OpportunityStatus.ARQUIVADA) {
      updateData.dataArquivamento = new Date();
    }

    const opportunity = await prisma.opportunity.findUnique({ where: { id } });
    if (!opportunity || opportunity.userId !== userId) {
      throw new Error('Oportunidade não encontrada.');
    }

    const updatedOpp = await prisma.opportunity.update({
      where: { id },
      data: updateData
    });

    if (estado === OpportunityStatus.GANHOU) {
      try {
        const msgConfig = await prisma.messageConfig.findUnique({ where: { userId } });
        if (msgConfig && msgConfig.autoEvents) {
          const events = msgConfig.autoEvents as any;
          if (events.oportunidadeGanhou && msgConfig.emailActive) {
            const user = await prisma.user.findUnique({ where: { id: userId } });
            if (user && user.email) {
              const { messageQueueService } = require('./MessageQueueService');
              const template = `Olá, Administrador!<br><br>A oportunidade do contrato <strong>${opportunity.numeroControlePNCP}</strong> (Empresa: ${opportunity.empresa}) foi marcada como <strong>GANHOU</strong> pelo usuário.<br><br>🎉 Parabéns por fechar mais um contrato!`;
              await messageQueueService.addToQueue({
                userId,
                opportunityId: opportunity.id,
                canal: 'EMAIL',
                tipo: 'AUTOMATICO',
                destinatario: user.email,
                assunto: `Oportunidade Ganha - ${opportunity.empresa}`,
                conteudo: template,
              });
            }
          }
        }
      } catch (errTrigger: any) {
        console.error('Erro ao enfileirar mensagem de oportunidade ganha', errTrigger);
      }
    }

    return updatedOpp;
  }

  /**
   * Atualizar dados da oportunidade
   */
  async updateOpportunity(id: string, userId: string, data: {
    produto?: string;
    valorEstimado?: number;
    anotacoes?: string;
    clientCompanyId?: string;
  }): Promise<Opportunity> {
    const opportunity = await prisma.opportunity.findUnique({ where: { id } });
    if (!opportunity || opportunity.userId !== userId) {
      throw new Error('Oportunidade não encontrada.');
    }

    return await prisma.opportunity.update({
      where: { id },
      data
    });
  }
}
