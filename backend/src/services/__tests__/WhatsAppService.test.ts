import { describe, it, expect, vi, beforeEach } from 'vitest';
import { WhatsAppService } from '../WhatsAppService';
import axios from 'axios';

vi.mock('axios');

describe('WhatsAppService', () => {
  let service: WhatsAppService;

  beforeEach(() => {
    vi.clearAllMocks();
    WhatsAppService.statusCache.clear();
    service = new WhatsAppService();
  });

  describe('getStatus', () => {
    it('deve retornar CONNECTED se a instância estiver aberta', async () => {
      vi.mocked(axios.get).mockResolvedValueOnce({
        data: {
          instance: {
            state: 'open',
            owner: '5511999999999',
          },
        },
      });

      const res = await service.getStatus('http://api-url', 'apikey123', 'instancia-teste');

      expect(axios.get).toHaveBeenCalledWith(
        'http://api-url/instance/connectionState/instancia-teste',
        expect.any(Object)
      );
      expect(res.status).toBe('CONNECTED');
      expect(res.number).toBe('5511999999999');
    });

    it('deve retornar DISCONNECTED e o qrcode se a instância estiver fechada', async () => {
      // Get retorna fechado
      vi.mocked(axios.get).mockResolvedValueOnce({
        data: {
          instance: {
            state: 'close',
          },
        },
      });
      // Post connect retorna o QR code
      vi.mocked(axios.post).mockResolvedValueOnce({
        data: {
          code: 'base64-qrcode-here',
        },
      });

      const res = await service.getStatus('http://api-url', 'apikey123', 'instancia-teste');

      expect(res.status).toBe('DISCONNECTED');
      expect(res.qrcode).toBe('base64-qrcode-here');
    });
  });

  describe('sendText', () => {
    it('deve enviar mensagem de texto com sucesso', async () => {
      vi.mocked(axios.post).mockResolvedValueOnce({
        data: {
          key: { id: 'whatsapp_msg_id' },
        },
      });

      const res = await service.sendText(
        'http://api-url',
        'apikey123',
        'instancia-teste',
        '5511999999999',
        'Minha Mensagem'
      );

      expect(axios.post).toHaveBeenCalledWith(
        'http://api-url/message/sendText/instancia-teste',
        {
          number: '5511999999999',
          text: 'Minha Mensagem',
        },
        expect.any(Object)
      );
      expect(res.success).toBe(true);
      expect(res.messageId).toBe('whatsapp_msg_id');
    });
  });
});
