import cron from 'node-cron';
import { ColetaService } from '../services/ColetaService';
import { logger } from '../utils/logger';
import { setupAutomationCron } from './automationCron';
import { messageQueueService } from '../services/MessageQueueService';

export const iniciarCronJobs = (): void => {
  const schedule = process.env.CRON_SCHEDULE || '0 3 * * *';

  logger.info(`[CRON] Agendando coleta diária: ${schedule}`);

  // Valida formato do cron
  if (!cron.validate(schedule)) {
    logger.error(`[CRON] Cron schedule inválido: ${schedule}`);
    return;
  }

  cron.schedule(schedule, async () => {
    logger.info('[CRON] Executando tarefa agendada...');
    await ColetaService.executarColetaDiaria();
  }, {
    scheduled: true,
    timezone: 'America/Sao_Paulo',
  });

  // Limpeza diária de contratos vencidos (todos os dias às 04:00)
  cron.schedule('0 4 * * *', async () => {
    logger.info('[CRON] Executando limpeza agendada de contratos vencidos...');
    try {
      await ColetaService.limparContratosVencidos();
    } catch (error) {
      logger.error('[CRON] Erro na limpeza agendada de contratos vencidos:', error);
    }
  }, {
    scheduled: true,
    timezone: 'America/Sao_Paulo',
  });

  // Automação inteligente (roda a cada minuto para checar)
  setupAutomationCron();

  // Processador de fila de mensagens (roda a cada 30 segundos)
  cron.schedule('*/30 * * * * *', async () => {
    try {
      await messageQueueService.processQueue();
    } catch (error) {
      logger.error('[CRON] Erro ao processar fila de mensagens:', error);
    }
  });

  logger.success('[CRON] Tarefa agendada com sucesso');
};
