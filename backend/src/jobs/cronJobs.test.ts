import { describe, it, expect, vi, beforeEach } from 'vitest';
import cron from 'node-cron';
import { iniciarCronJobs } from './cronJobs';

vi.mock('node-cron', () => {
  return {
    default: {
      schedule: vi.fn(),
      validate: vi.fn(() => true),
    },
  };
});

vi.mock('./automationCron', () => ({
  setupAutomationCron: vi.fn(),
}));

vi.mock('../services/ColetaService', () => ({
  ColetaService: {
    executarColetaDiaria: vi.fn(),
    limparContratosVencidos: vi.fn(),
  },
}));

describe('cronJobs', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('deve agendar o processador de fila de mensagens a cada 5 minutos', () => {
    iniciarCronJobs();
    
    // O processador de fila deve ser agendado com a nova frequência de 5 minutos
    expect(cron.schedule).toHaveBeenCalledWith(
      '*/5 * * * *',
      expect.any(Function)
    );
  });
});
