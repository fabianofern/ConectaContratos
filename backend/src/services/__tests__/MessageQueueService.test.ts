import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MessageQueueService } from '../MessageQueueService';
import { PrismaClient } from '@prisma/client';

const { mockEmailSend, mockWhatsAppSend, mPrismaClient } = vi.hoisted(() => {
  return {
    mockEmailSend: vi.fn(),
    mockWhatsAppSend: vi.fn(),
    mPrismaClient: {
      messageConfig: {
        findUnique: vi.fn(),
        create: vi.fn(),
      },
      messageLog: {
        create: vi.fn(),
        findMany: vi.fn(),
        update: vi.fn(),
      },
    },
  };
});

vi.mock('../EmailService', () => {
  return {
    EmailService: class {
      send = mockEmailSend;
    }
  };
});

vi.mock('../WhatsAppService', () => {
  return {
    WhatsAppService: class {
      sendText = mockWhatsAppSend;
    }
  };
});

vi.mock('@prisma/client', () => {
  return {
    PrismaClient: class {
      messageConfig = mPrismaClient.messageConfig;
      messageLog = mPrismaClient.messageLog;
    },
  };
});

describe('MessageQueueService', () => {
  let queueService: MessageQueueService;
  let prisma: any;

  beforeEach(() => {
    vi.clearAllMocks();
    prisma = new PrismaClient();
    queueService = new MessageQueueService();
  });

  describe('addToQueue', () => {
    it('deve enfileirar com sucesso criando um MessageLog PENDENTE', async () => {
      prisma.messageConfig.findUnique.mockResolvedValue({ id: 'config_123', userId: 'user_123' });
      prisma.messageLog.create.mockResolvedValue({ id: 'log_abc', status: 'PENDENTE' });

      const log = await queueService.addToQueue({
        userId: 'user_123',
        canal: 'EMAIL',
        tipo: 'MANUAL',
        destinatario: 'test@teste.com',
        conteudo: 'Conteúdo',
      });

      expect(prisma.messageConfig.findUnique).toHaveBeenCalledWith({ where: { userId: 'user_123' } });
      expect(prisma.messageLog.create).toHaveBeenCalled();
      expect(log.status).toBe('PENDENTE');
    });
  });

  describe('processQueue', () => {
    it('deve marcar erro se o e-mail não estiver ativo nas configurações', async () => {
      const pendingLogs = [
        {
          id: 'log_1',
          canal: 'EMAIL',
          destinatario: 'test@test.com',
          conteudo: 'Conteúdo',
          config: {
            id: 'config_123',
            emailActive: false, // Desativado
          },
        },
      ];

      prisma.messageLog.findMany.mockResolvedValue(pendingLogs);

      await queueService.processQueue();

      expect(prisma.messageLog.update).toHaveBeenCalledWith({
        where: { id: 'log_1' },
        data: {
          status: 'ERRO',
          erro: 'Canal E-mail (Resend) não está ativo nas configurações.',
        },
      });
      expect(mockEmailSend).not.toHaveBeenCalled();
    });

    it('deve chamar o EmailService e marcar como ENVIADO se o envio for bem sucedido', async () => {
      const pendingLogs = [
        {
          id: 'log_1',
          canal: 'EMAIL',
          destinatario: 'test@test.com',
          conteudo: 'Conteúdo',
          assunto: 'Assunto',
          config: {
            id: 'config_123',
            emailActive: true,
            emailApiKey: 'api_key_valid',
            emailFrom: 'from@test.com',
            emailName: 'Empresa',
          },
        },
      ];

      prisma.messageLog.findMany.mockResolvedValue(pendingLogs);
      mockEmailSend.mockResolvedValueOnce({ success: true, messageId: 'email_id_1' });

      await queueService.processQueue();

      expect(mockEmailSend).toHaveBeenCalledWith(
        'api_key_valid',
        'from@test.com',
        'Empresa',
        'test@test.com',
        'Assunto',
        'Conteúdo'
      );
      expect(prisma.messageLog.update).toHaveBeenCalledWith({
        where: { id: 'log_1' },
        data: {
          status: 'ENVIADO',
          sentAt: expect.any(Date),
          erro: null,
        },
      });
    });
  });
});
