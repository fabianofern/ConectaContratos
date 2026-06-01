import { ContractImportService } from './ContractImportService';
import { PncpService } from './PncpService';
import { PdfService } from './PdfService';
import prisma from '../config/database';
import { logger } from '../utils/logger';
import path from 'path';
import fs from 'fs/promises';
import { LogService } from './LogService';

export class ColetaService {
  /**
   * Executa coleta diária de contratos do PNCP
   * Busca contratos do dia anterior
   */
  static async executarColetaDiaria(): Promise<void> {
    const agora = new Date();
    const ontem = new Date(agora);
    ontem.setDate(ontem.getDate() - 1);

    const dataInicial = this.formatarData(ontem);
    const dataFinal = dataInicial; // Mesmo dia

    logger.info(`[CRON] Iniciando coleta diária: ${dataInicial}`);

    try {
      // Registra início da coleta
      const schedule = await prisma.coletaSchedule.create({
        data: {
          dataInicial: ontem,
          dataFinal: ontem,
          status: 'RUNNING',
          startedAt: new Date(),
        },
      });

      // Executa importação
      const stats = await ContractImportService.importarContratos(dataInicial, dataFinal);

      // Atualiza status
      await prisma.coletaSchedule.update({
        where: { id: schedule.id },
        data: {
          status: 'COMPLETED',
          contratosInseridos: stats.inseridos,
          completedAt: new Date(),
        },
      });

      // Registra na ColetaDiaria (meia-noite UTC)
      const dataColeta = new Date();
      dataColeta.setUTCHours(0, 0, 0, 0);
      await prisma.coletaDiaria.upsert({
        where: { data: dataColeta },
        update: {
          contratosColetados: stats.inseridos,
          status: 'SUCESSO',
          erro: null,
        },
        create: {
          data: dataColeta,
          contratosColetados: stats.inseridos,
          status: 'SUCESSO',
        },
      });

      logger.success(`[CRON] Coleta concluída: ${stats.inseridos} contratos inseridos`);

      // Tentar baixar PDFs dos novos contratos
      await this.baixarPdfsDosNovosContratos();

    } catch (error) {
      logger.error('[CRON] Erro na coleta diária', error);

      // Gatilho de notificação automática por e-mail de erro na coleta
      try {
        const configs = await prisma.messageConfig.findMany({
          where: { emailActive: true }
        });
        for (const config of configs) {
          const events = config.autoEvents as any;
          if (events && events.erroColeta) {
            const user = await prisma.user.findUnique({ where: { id: config.userId } });
            if (user && user.email) {
              const { messageQueueService } = require('./MessageQueueService');
              const template = `Olá, Administrador!<br><br>Ocorreu um erro crítico durante a execução da coleta diária no sistema ConectaContratos.<br><br><strong>Detalhes do erro:</strong><br>${(error as Error).message}<br><br>Por favor, verifique os logs do servidor para obter mais informações.`;
              await messageQueueService.addToQueue({
                userId: config.userId,
                canal: 'EMAIL',
                tipo: 'AUTOMATICO',
                destinatario: user.email,
                assunto: `Erro Crítico na Coleta Diária - ConectaContratos`,
                conteudo: template,
              });
            }
          }
        }
      } catch (errTrigger: any) {
        logger.error('[CRON] Erro ao tentar enviar e-mail de alerta de erro de coleta', errTrigger);
      }

      await LogService.logError({
        operation: 'API_FETCH',
        error: error,
      });

      // Registra falha no schedule
      await prisma.coletaSchedule.create({
        data: {
          dataInicial: ontem,
          dataFinal: ontem,
          status: 'FAILED',
          errorMessage: (error as Error).message,
          startedAt: new Date(),
        },
      });

      // Registra falha na ColetaDiaria (meia-noite UTC)
      const dataColeta = new Date();
      dataColeta.setUTCHours(0, 0, 0, 0);
      await prisma.coletaDiaria.upsert({
        where: { data: dataColeta },
        update: {
          status: 'FALHA',
          erro: (error as Error).message,
        },
        create: {
          data: dataColeta,
          status: 'FALHA',
          erro: (error as Error).message,
        },
      });
    }
  }

  /**
   * Baixa PDFs dos contratos recém-inseridos que ainda não têm arquivos
   */
  static async baixarPdfsDosNovosContratos(): Promise<void> {
    logger.info('[CRON] Buscando PDFs dos novos contratos...');

    const contratosSemArquivos = await prisma.contract.findMany({
      where: {
        files: { none: {} },
        statusProcessamento: 'BRUTO',
      },
      take: 50, // Limite por execução para não sobrecarregar
    });

    logger.info(`[CRON] ${contratosSemArquivos.length} contratos sem arquivos para processar nesta rodada`);

    for (const contract of contratosSemArquivos) {
      try {
        const pncpFiles = await PncpService.buscarArquivosDoContrato(contract.numeroControlePNCP);
        
        for (const pFile of pncpFiles) {
          // Usa .toString() para evitar erro de tipo com o Prisma
          const sequencialStr = pFile.sequencialDocumento.toString();

          let dbFile = await prisma.contractFile.findFirst({
            where: { contractId: contract.id, sequencialDocumento: sequencialStr }
          });

          if (!dbFile) {
            dbFile = await prisma.contractFile.create({
              data: {
                contractId: contract.id,
                sequencialDocumento: sequencialStr,
                titulo: pFile.titulo,
                tipoDocumento: pFile.tipoDocumentoNome,
                url: pFile.url,
              }
            });
          }

          if (dbFile.downloaded && dbFile.filePath) continue;

          // Baixar o binário
          const buffer = await PncpService.baixarArquivo(contract.numeroControlePNCP, sequencialStr, dbFile.url || undefined);
          
          const filename = `${sequencialStr}_${dbFile.titulo.replace(/[/\\?%*:|"<>]/g, '_')}.pdf`;
          const filePath = PdfService.getContractDownloadPath(contract.id, filename);
          
          const contractDir = path.dirname(filePath);
          await fs.mkdir(contractDir, { recursive: true });
          
          await fs.writeFile(filePath, buffer);

          await prisma.contractFile.update({
            where: { id: dbFile.id },
            data: {
              downloaded: true,
              filePath: filePath,
              fileSize: buffer.length,
            }
          });
        }

        await prisma.contract.update({
          where: { id: contract.id },
          data: { statusProcessamento: 'PDF_BAIXADO' },
        });

        // Delay para respeitar rate limit
        await this.delay(2000);
      } catch (error) {
        logger.error(`[CRON] Erro ao baixar PDFs do contrato ${contract.id}`, error);

        await LogService.logError({
          operation: 'PDF_DOWNLOAD',
          error: error,
          contractId: contract.id
        });
      }
    }
  }

  /**
   * Formata data para AAAAMMDD
   */
  private static formatarData(data: Date): string {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const dia = String(data.getDate()).padStart(2, '0');
    return `${ano}${mes}${dia}`;
  }

  private static delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
