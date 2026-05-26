import prisma from '../config/database';
import { logger } from '../utils/logger';

export class AutomationConfigService {
  async list(userId: string) {
    return prisma.automationConfig.findMany({
      where: { userId },
      include: {
        clientCompany: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getById(id: string, userId: string) {
    const config = await prisma.automationConfig.findUnique({
      where: { id },
      include: {
        clientCompany: true,
      },
    });

    if (!config || config.userId !== userId) {
      throw new Error('Configuração não encontrada');
    }

    return config;
  }

  async create(userId: string, data: any) {
    // Validação de nome único
    const exists = await prisma.automationConfig.findUnique({
      where: {
        userId_nome: {
          userId,
          nome: data.nome,
        },
      },
    });

    if (exists) {
      throw new Error('Já existe uma configuração com este nome.');
    }

    return prisma.automationConfig.create({
      data: {
        userId,
        clientCompanyId: data.clientCompanyId,
        nome: data.nome,
        ativa: data.ativa ?? true,
        horarioExecucao: data.horarioExecucao,
        diasSemana: data.diasSemana,
        filtroPalavraObjeto: data.filtroPalavraObjeto,
        filtroUF: data.filtroUF,
        filtroEsfera: data.filtroEsfera,
        filtroPoder: data.filtroPoder,
        filtroValorMin: data.filtroValorMin,
        filtroValorMax: data.filtroValorMax,
        filtroCategoria: data.filtroCategoria,
        filtroBuscaLivre: data.filtroBuscaLivre,
        filtroPalavrasChave: data.filtroPalavrasChave || [],
        thresholdTermos: data.thresholdTermos ?? 3,
        criarSePalavraDireta: data.criarSePalavraDireta ?? true,
        maxOportunidades: data.maxOportunidades ?? 20,
        ignorarAnalisados: data.ignorarAnalisados ?? true,
      },
    });
  }

  async update(id: string, userId: string, data: any) {
    const config = await this.getById(id, userId);

    if (data.nome && data.nome !== config.nome) {
      const exists = await prisma.automationConfig.findUnique({
        where: {
          userId_nome: {
            userId,
            nome: data.nome,
          },
        },
      });

      if (exists) {
        throw new Error('Já existe uma configuração com este nome.');
      }
    }

    return prisma.automationConfig.update({
      where: { id },
      data: {
        clientCompanyId: data.clientCompanyId,
        nome: data.nome,
        ativa: data.ativa,
        horarioExecucao: data.horarioExecucao,
        diasSemana: data.diasSemana,
        filtroPalavraObjeto: data.filtroPalavraObjeto,
        filtroUF: data.filtroUF,
        filtroEsfera: data.filtroEsfera,
        filtroPoder: data.filtroPoder,
        filtroValorMin: data.filtroValorMin,
        filtroValorMax: data.filtroValorMax,
        filtroCategoria: data.filtroCategoria,
        filtroBuscaLivre: data.filtroBuscaLivre,
        filtroPalavrasChave: data.filtroPalavrasChave,
        thresholdTermos: data.thresholdTermos,
        criarSePalavraDireta: data.criarSePalavraDireta,
        maxOportunidades: data.maxOportunidades,
        ignorarAnalisados: data.ignorarAnalisados,
      },
    });
  }

  async updateStatus(id: string, userId: string, ativa: boolean) {
    await this.getById(id, userId);
    return prisma.automationConfig.update({
      where: { id },
      data: { ativa },
    });
  }

  async delete(id: string, userId: string) {
    await this.getById(id, userId);
    // Hard delete is allowed for configs per instructions (or maybe soft delete, but instruction 7.1 says "Excluir (com confirmação)"). 
    // Wait, prompt 12.7 says "Soft delete nas configs. Nunca remover, apenas inativar."
    // Let's implement soft delete by deactivating it and maybe renaming it to avoid unique constraint issues
    const config = await this.getById(id, userId);
    return prisma.automationConfig.update({
      where: { id },
      data: { 
        ativa: false,
        nome: `${config.nome}_deleted_${Date.now()}` // Allow new config with same name
      },
    });
  }

  async getStats(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [ativas, inativas, execucoesHoje, oportunidadesHoje] = await Promise.all([
      prisma.automationConfig.count({ where: { userId, ativa: true } }),
      prisma.automationConfig.count({ where: { userId, ativa: false, nome: { not: { contains: '_deleted_' } } } }),
      prisma.automationLog.count({
        where: {
          config: { userId },
          inicioExecucao: { gte: today },
        },
      }),
      prisma.opportunity.count({
        where: {
          userId,
          source: 'AUTOMACAO',
          createdAt: { gte: today },
        },
      }),
    ]);

    // get sum of pdfs etc for today from logs
    const logsHoje = await prisma.automationLog.aggregate({
      where: {
        config: { userId },
        inicioExecucao: { gte: today },
      },
      _sum: {
        contratosBuscados: true,
        pdfsAnalisados: true,
      },
    });

    return {
      ativas,
      inativas,
      execucoesHoje,
      oportunidadesCriadasHoje: oportunidadesHoje,
      contratosAnalisadosHoje: logsHoje._sum?.contratosBuscados || 0,
      pdfsProcessadosHoje: logsHoje._sum?.pdfsAnalisados || 0,
    };
  }
}
