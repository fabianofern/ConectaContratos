import cron from 'node-cron';
import prisma from '../config/database';
import { AutomationExecutionService } from '../services/AutomationExecutionService';
import { logger } from '../utils/logger';

const executionService = new AutomationExecutionService();

export function setupAutomationCron() {
  // Roda a cada minuto
  cron.schedule('* * * * *', async () => {
    try {
      const now = new Date();
      // '14:30' etc
      const currentHour = String(now.getHours()).padStart(2, '0');
      const currentMin = String(now.getMinutes()).padStart(2, '0');
      const timeStr = `${currentHour}:${currentMin}`;

      const diasSemanaMap = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB'];
      const diaAtualStr = diasSemanaMap[now.getDay()];

      const configsToRun = await prisma.automationConfig.findMany({
        where: {
          ativa: true,
          horarioExecucao: timeStr,
        }
      });

      for (const config of configsToRun) {
        // Verifica se o dia da semana está ativo
        if (!config.diasSemana.includes(diaAtualStr)) {
          continue;
        }
        
        logger.info(`Cron: Iniciando automação ${config.nome} (ID: ${config.id})`);
        try {
          const log = await executionService.startExecution(config.id, config.userId);
          // Executa em background
          executionService.processPhases(config.id, config.userId, log.id).catch(err => {
            logger.error(`Cron: Erro ao executar automação ${config.id}:`, err);
          });
        } catch (err) {
          logger.error(`Cron: Falha ao iniciar automação ${config.id}:`, err);
        }
      }
    } catch (err) {
      logger.error('Erro na rotina de verificação do Cron de Automação', err);
    }
  });

  logger.info('🤖 Cron de automação inteligente configurado');
}
