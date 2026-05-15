import dotenv from 'dotenv';
dotenv.config();

import app from './app';
import { logger } from './utils/logger';

import { iniciarCronJobs } from './jobs/cronJobs';

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  logger.success(`🚀 Servidor ConectaContratos rodando na porta ${PORT}`);
  logger.info(`📊 Ambiente: ${process.env.NODE_ENV || 'development'}`);
  logger.info(`🔗 Health check: http://localhost:${PORT}/health`);

  // Inicia CRON jobs
  if (process.env.NODE_ENV === 'production' || process.env.ENABLE_CRON === 'true') {
    iniciarCronJobs();
  }
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM recebido. Encerrando servidor...');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT recebido. Encerrando servidor...');
  process.exit(0);
});
