import { describe, it, expect, vi, beforeEach } from 'vitest';
import { EmailService } from '../EmailService';
import axios from 'axios';

vi.mock('axios');

describe('EmailService', () => {
  let service: EmailService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new EmailService();
  });

  it('deve enviar e-mail com sucesso', async () => {
    const mockResponse = { data: { id: 'email_id_123' } };
    vi.mocked(axios.post).mockResolvedValueOnce(mockResponse);

    const res = await service.send(
      'key_abc',
      'from@teste.com',
      'Nome Teste',
      'to@teste.com',
      'Assunto',
      '<p>HTML</p>'
    );

    expect(axios.post).toHaveBeenCalledWith(
      'https://api.resend.com/emails',
      {
        from: 'Nome Teste <from@teste.com>',
        to: 'to@teste.com',
        subject: 'Assunto',
        html: '<p>HTML</p>',
      },
      {
        headers: {
          Authorization: 'Bearer key_abc',
          'Content-Type': 'application/json',
        },
      }
    );
    expect(res.success).toBe(true);
    expect(res.messageId).toBe('email_id_123');
  });

  it('deve lidar com erros de requisição', async () => {
    const mockError = {
      response: {
        data: { message: 'API Key inválida' }
      }
    };
    vi.mocked(axios.post).mockRejectedValueOnce(mockError);

    const res = await service.send(
      'key_invalid',
      'from@teste.com',
      'Nome Teste',
      'to@teste.com',
      'Assunto',
      '<p>HTML</p>'
    );

    expect(res.success).toBe(false);
    expect(res.error).toBe('API Key inválida');
  });
});
