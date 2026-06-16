import prisma from '../config/database';
import { logger } from '../utils/logger';
import { RateLimitService } from './RateLimitService';
import { ThresholdService } from './ThresholdService';
import { PncpService } from './PncpService';
import { PdfService } from './PdfService';
import { ContractImportService } from './ContractImportService';
import { ColetaService } from './ColetaService';

const rateLimitService = new RateLimitService();
const thresholdService = new ThresholdService();
const pncpService = new PncpService();

// State in memory for active executions to handle cancelation and progress
const activeExecutions = new Map<string, {
  isCanceled: boolean;
  phase: number;
  progress: number; // 0-100
  details: string[];
}>();

export class AutomationExecutionService {
  
  async startExecution(configId: string, userId: string) {
    const config = await prisma.automationConfig.findUnique({
      where: { id: configId },
    });

    if (!config || config.userId !== userId) {
      throw new Error('Configuração não encontrada');
    }

    const log = await prisma.automationLog.create({
      data: {
        configId,
        inicioExecucao: new Date(),
        status: 'EM_ANDAMENTO',
        detalhes: [],
      },
    });

    activeExecutions.set(log.id, {
      isCanceled: false,
      phase: 1,
      progress: 0,
      details: [`Iniciando execução para config ${config.nome}`],
    });

    // Update config last execution time
    await prisma.automationConfig.update({
      where: { id: configId },
      data: { ultimaExecucao: new Date() },
    });

    return log;
  }

  async cancelExecution(logId: string) {
    const exec = activeExecutions.get(logId);
    if (exec) {
      exec.isCanceled = true;
      exec.details.push('Cancelamento solicitado pelo usuário. Finalizando fase atual de forma segura...');
    }
  }

  async getExecutionStatus(logId: string) {
    const exec = activeExecutions.get(logId);
    if (exec) {
      return {
        status: exec.isCanceled ? 'CANCELANDO' : 'EM_ANDAMENTO',
        phase: exec.phase,
        progress: exec.progress,
        details: exec.details,
      };
    }
    
    // Se não estiver em memória, busca do banco
    const log = await prisma.automationLog.findUnique({ where: { id: logId } });
    if (!log) throw new Error('Log não encontrado');
    
    return {
      status: log.status,
      phase: 4, // finalizado
      progress: 100,
      details: Array.isArray(log.detalhes) ? log.detalhes : [],
    };
  }

  async processPhases(configId: string, userId: string, logId: string) {
    const exec = activeExecutions.get(logId)!;
    
    try {
      const config = await prisma.automationConfig.findUnique({
        where: { id: configId },
      });
      if (!config) throw new Error('Configuração não encontrada');

      // Helper function to append log details
      const addDetail = async (msg: string) => {
        exec.details.push(msg);
        logger.info(`[AutoExec ${logId}] ${msg}`);
      };

      // ==========================================
      // VALIDAÇÃO DA COLETA DIÁRIA
      // ==========================================
      await addDetail(`Validando se a coleta diária foi realizada...`);
      
      const dataColeta = new Date();
      dataColeta.setUTCHours(0, 0, 0, 0);

      const coletaHoje = await prisma.coletaDiaria.findUnique({
        where: { data: dataColeta }
      });

      if (!coletaHoje || coletaHoje.status !== 'SUCESSO') {
        const erroMsg = `Coleta diária de ${dataColeta.toLocaleDateString('pt-BR')} não foi realizada ou falhou. Automação abortada.`;
        await addDetail(erroMsg);
        await this.finalizeLog(logId, 'FALHA', erroMsg);
        return;
      }

      await addDetail(`Coleta diária encontrada com sucesso. Contratos coletados: ${coletaHoje.contratosColetados}.`);

      // Vincula coleta ao log
      await prisma.automationLog.update({
        where: { id: logId },
        data: { 
          coletaDiariaId: coletaHoje.id,
          contratosBuscados: coletaHoje.contratosColetados
        },
      });

      if (exec.isCanceled) {
        await this.finalizeLog(logId, 'CANCELADO');
        return;
      }

      // ==========================================
      // FASE 1: FILTRO BANCO (POSTGRESQL)
      // ==========================================
      await addDetail(`Iniciando Fase 1 (Filtro Banco)`);
      exec.phase = 1;
      exec.progress = 40;

      const ontemStart = new Date();
      ontemStart.setDate(ontemStart.getDate() - 1);
      ontemStart.setHours(0, 0, 0, 0);
      const ontemEnd = new Date();
      ontemEnd.setDate(ontemEnd.getDate() - 1);
      ontemEnd.setHours(23, 59, 59, 999);

      const filterConditions: any = {
        dataPublicacaoPncp: {
          gte: ontemStart,
          lte: ontemEnd,
        },
        statusProcessamento: { not: 'ERRO' },
      };

      if (config.filtroPalavraObjeto) {
        filterConditions.objetoContrato = { contains: config.filtroPalavraObjeto, mode: 'insensitive' };
      }
      if (config.filtroUF && config.filtroUF !== 'Todas') {
        filterConditions.unidadeUf = config.filtroUF;
      }
      if (config.filtroEsfera && config.filtroEsfera !== 'Todas') {
        filterConditions.esfera = config.filtroEsfera;
      }
      if (config.filtroPoder && config.filtroPoder !== 'Todas') {
        filterConditions.poder = config.filtroPoder;
      }
      if (config.filtroValorMin || config.filtroValorMax) {
        filterConditions.valorGlobal = {};
        if (config.filtroValorMin) filterConditions.valorGlobal.gte = config.filtroValorMin;
        if (config.filtroValorMax) filterConditions.valorGlobal.lte = config.filtroValorMax;
      }
      
      if (config.ignorarAnalisados) {
        filterConditions.NOT = {
          analisadoPorConfigs: { has: configId }
        };
      }

      const contratosFiltrados = await prisma.contract.findMany({
        where: filterConditions,
        select: { id: true, numeroControlePNCP: true, valorGlobal: true, nomeRazaoSocialFornecedor: true, niFornecedor: true, objetoContrato: true },
        take: 200,
      });

      const contratosFiltradosCount = contratosFiltrados.length;
      
      await prisma.automationLog.update({
        where: { id: logId },
        data: { contratosFiltrados: contratosFiltradosCount },
      });

      await addDetail(`Fase 1 concluída. ${contratosFiltradosCount} contratos passaram pelos filtros avançados.`);

      if (exec.isCanceled) {
        await this.finalizeLog(logId, 'CANCELADO');
        return;
      }
      
      if (contratosFiltradosCount === 0) {
        await addDetail(`Nenhum contrato para a Fase 2 (Análise de PDFs). Finalizando com sucesso.`);
        await this.finalizeLog(logId, 'SUCESSO');
        return;
      }

      await addDetail(`Aguardando 10s antes da Fase 2...`);
      await this.sleep(10000); // Curto delay de segurança para iniciar download
      if (exec.isCanceled) {
        await this.finalizeLog(logId, 'CANCELADO');
        return;
      }

      // ==========================================
      // FASE 2: ANÁLISE DE PDFs
      // ==========================================
      exec.phase = 2;
      exec.progress = 70;
      await addDetail(`Iniciando Fase 2 (Análise de PDFs)`);

      // Carrega Palavras-chave associadas
      const keywords = await prisma.keyword.findMany({
        where: {
          id: { in: config.filtroPalavrasChave }
        },
        include: { terms: true }
      });

      let pdfsBaixadosCount = 0;
      let pdfsAnalisadosCount = 0;
      let oportunidadesCriadas = 0;
      let quaseOportunidades = 0;
      let errosProcessamento = 0;

      for (const contrato of contratosFiltrados) {
        if (exec.isCanceled) break;

        if (oportunidadesCriadas >= config.maxOportunidades) {
          await addDetail(`Limite de ${config.maxOportunidades} oportunidades atingido. Parando processamento.`);
          break;
        }

        try {
          // Marca como analisado por esta config
          if (config.ignorarAnalisados) {
            await prisma.contract.update({
              where: { id: contrato.id },
              data: {
                analisadoPorConfigs: { push: configId }
              }
            });
          }

          // Evita duplicidade de oportunidade para o mesmo cliente
          const existingOpp = await prisma.opportunity.findFirst({
            where: {
              contractId: contrato.id,
              clientCompanyId: config.clientCompanyId
            }
          });

          if (existingOpp) {
            await addDetail(`Contrato ${contrato.numeroControlePNCP} já vinculado a este cliente. Ignorando.`);
            continue;
          }

          // Baixa os links do contrato respeitando rate limits
          await rateLimitService.waitForDownloadLimit();
          
          await ColetaService.baixarPdfsDeContrato(contrato);
          pdfsBaixadosCount++;

          const files = await prisma.contractFile.findMany({
            where: { contractId: contrato.id }
          });
          
          // Extrai o texto dos PDFs salvos
          for (const file of files) {
            if (file.filePath && !file.extractedText) {
              const result = await PdfService.extractText(file.filePath);
              await prisma.contractFile.update({
                where: { id: file.id },
                data: { extractedText: result.text }
              });
              file.extractedText = result.text;
            }
          }
          
          let hasMatchForContract = false;
          let bestKeyword = '';

          for (const file of files) {
            if (!file.extractedText) continue;
            pdfsAnalisadosCount++;

            for (const kw of keywords) {
              const evaluation = thresholdService.evaluate(
                file.extractedText, 
                kw, 
                config.thresholdTermos, 
                config.criarSePalavraDireta
              );

              if (evaluation.match) {
                hasMatchForContract = true;
                bestKeyword = kw.nome;
                await addDetail(`MATCH: ${kw.nome} no arquivo ${file.titulo} do contrato ${contrato.numeroControlePNCP} (Motivo: ${evaluation.reason})`);
                break;
              } else if (evaluation.termosEncontrados.length > 0) {
                quaseOportunidades++;
                await addDetail(`QUASE: Contrato ${contrato.numeroControlePNCP}. Termos de '${kw.nome}': ${evaluation.termosEncontrados.length}/${config.thresholdTermos}`);
              }
            }

            if (hasMatchForContract) break;
          }

          if (hasMatchForContract) {
            const createdOpp = await prisma.opportunity.create({
              data: {
                userId,
                contractId: contrato.id,
                clientCompanyId: config.clientCompanyId,
                numeroControlePNCP: contrato.numeroControlePNCP,
                empresa: contrato.nomeRazaoSocialFornecedor,
                cnpj: contrato.niFornecedor,
                valorGlobal: contrato.valorGlobal,
                objeto: contrato.objetoContrato,
                produto: bestKeyword,
                valorEstimado: contrato.valorGlobal,
                estado: 'NOVA',
                source: 'AUTOMACAO',
                automationLogId: logId,
                anotacoes: `Gerado pela automação '${config.nome}' na Fase 2.`
              }
            });
            oportunidadesCriadas++;

            // Gatilho de notificação automática de oportunidade criada
            try {
              const msgConfig = await prisma.messageConfig.findUnique({ where: { userId } });
              if (msgConfig && msgConfig.autoEvents) {
                const events = msgConfig.autoEvents as any;
                if (events.oportunidadeCriada) {
                  const client = await prisma.clientCompany.findUnique({
                    where: { id: config.clientCompanyId }
                  });
                  
                  if (client) {
                    const template = `Olá! Identificamos uma oportunidade:\n\n🏢 Empresa: ${contrato.nomeRazaoSocialFornecedor}\n📋 CNPJ: ${contrato.niFornecedor}\n💰 Valor do Contrato: R$ ${contrato.valorGlobal.toString()}\n🏷️ Produto: ${bestKeyword}\n\n🔗 Buscar dados da empresa: https://publica.cnpj.ws/cnpj/${contrato.niFornecedor}`;
                    
                    const { messageQueueService } = require('./MessageQueueService');

                    if (msgConfig.emailActive && client.email) {
                      await messageQueueService.addToQueue({
                        userId,
                        opportunityId: createdOpp.id,
                        clientCompanyId: client.id,
                        canal: 'EMAIL',
                        tipo: 'AUTOMATICO',
                        destinatario: client.email,
                        assunto: `Nova Oportunidade - ${contrato.nomeRazaoSocialFornecedor}`,
                        conteudo: template.replace(/\n/g, '<br>'),
                      });
                    }
                    
                    if (msgConfig.whatsappActive && client.whatsapp) {
                      await messageQueueService.addToQueue({
                        userId,
                        opportunityId: createdOpp.id,
                        clientCompanyId: client.id,
                        canal: 'WHATSAPP',
                        tipo: 'AUTOMATICO',
                        destinatario: client.whatsapp,
                        conteudo: template,
                      });
                    }
                  }
                }
              }
            } catch (errTrigger: any) {
              logger.error(`Erro ao disparar mensagens automáticas de oportunidade criada: ${errTrigger.message}`);
            }
          }

        } catch (err: any) {
          errosProcessamento++;
          await addDetail(`Erro ao processar contrato ${contrato.numeroControlePNCP}: ${err.message}`);
        }
      }

      await prisma.automationLog.update({
        where: { id: logId },
        data: { 
          pdfsBaixados: pdfsBaixadosCount,
          pdfsAnalisados: pdfsAnalisadosCount,
          oportunidadesCriadas,
          quaseOportunidades,
          erros: errosProcessamento
        },
      });

      exec.progress = 100;
      await addDetail(`Fase 2 concluída. ${oportunidadesCriadas} oportunidades criadas.`);

      const finalStatus = exec.isCanceled ? 'CANCELADO' : (errosProcessamento > 0 ? 'PARCIAL' : 'SUCESSO');
      await this.finalizeLog(logId, finalStatus);

    } catch (err: any) {
      const exec = activeExecutions.get(logId)!;
      exec.details.push(`Erro Crítico na Automação: ${err.message}`);
      await this.finalizeLog(logId, 'FALHA', err.message);
    }
  }

  private async sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private async finalizeLog(logId: string, status: string, errorMsg?: string) {
    const exec = activeExecutions.get(logId);
    
    await prisma.automationLog.update({
      where: { id: logId },
      data: {
        status,
        fimExecucao: new Date(),
        detalhes: exec?.details,
        mensagemErro: errorMsg
      }
    });

    activeExecutions.delete(logId);
  }
}
