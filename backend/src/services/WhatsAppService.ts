import axios from 'axios';
import { logger } from '../utils/logger';

interface StatusCache {
  status: string;
  number?: string;
  qrcode?: string;
  timestamp: number;
}

export class WhatsAppService {
  public static statusCache = new Map<string, StatusCache>();

  // Auxiliar para limpar número (deixa apenas dígitos)
  private cleanNumber(num: string): string {
    return num.replace(/\D/g, '');
  }

  async getStatus(
    url: string,
    apiKey: string,
    instanceName: string,
    phoneNumber?: string
  ): Promise<{ status: string; number?: string; qrcode?: string; pairingCode?: string }> {
    const cacheKey = `${url}#${instanceName}#${phoneNumber || ''}`;
    const cached = WhatsAppService.statusCache.get(cacheKey);
    const now = Date.now();

    if (cached && now - cached.timestamp < 5000) {
      return {
        status: cached.status,
        number: cached.number,
        qrcode: cached.qrcode,
        pairingCode: (cached as any).pairingCode,
      };
    }

    try {
      // 1. Verificar o estado da conexão
      const resState = await axios.get(
        `${url}/instance/connectionState/${instanceName}`,
        {
          headers: { apikey: apiKey },
          timeout: 4000,
        }
      );

      const isConnected = resState.data?.instance?.state === 'open';
      const number = resState.data?.instance?.owner || null;

      if (isConnected) {
        const result = { status: 'CONNECTED', number: number || undefined };
        WhatsAppService.statusCache.set(cacheKey, { ...result, timestamp: now });
        return result;
      }

      // 2. Se não estiver conectado, tenta obter o QR Code (ou Pairing Code)
      let qrcode: string | undefined = undefined;
      let pairingCode: string | undefined = undefined;
      try {
        if (phoneNumber && phoneNumber.trim() !== '') {
          const cleanPhone = phoneNumber.replace(/\D/g, '');
          logger.info(`[WhatsApp] Solicitando código de pareamento para o número ${cleanPhone}`);
          const resConnect = await axios.get(
            `${url}/instance/connect/${instanceName}?number=${cleanPhone}`,
            {
              headers: { apikey: apiKey },
              timeout: 4000,
            }
          );
          if (resConnect.data?.code) {
            pairingCode = resConnect.data.code;
          } else if (resConnect.data?.pairingCode) {
            pairingCode = resConnect.data.pairingCode;
          }
        } else {
          const resConnect = await axios.post(
            `${url}/instance/connect/${instanceName}`,
            {},
            {
              headers: { apikey: apiKey },
              timeout: 4000,
            }
          );
          if (resConnect.data?.code) {
            qrcode = resConnect.data.code; // QR code em formato base64 ou string
          } else if (resConnect.data?.qrcode?.base64) {
            qrcode = resConnect.data.qrcode.base64;
          } else if (resConnect.data?.base64) {
            qrcode = resConnect.data.base64;
          }
        }
      } catch (errConnect: any) {
        // Se a instância não existe, podemos tentar criá-la ou apenas reportar desconectado
        const errorMsg = errConnect.response?.data?.message || errConnect.message || '';
        if (errorMsg.includes('not found') || errConnect.response?.status === 404) {
          logger.warn(`Instância ${instanceName} não encontrada. Criando...`);
          await this.createInstance(url, apiKey, instanceName);
          // Tenta conectar novamente
          try {
            if (phoneNumber && phoneNumber.trim() !== '') {
              const cleanPhone = phoneNumber.replace(/\D/g, '');
              const resConnectRetry = await axios.get(
                `${url}/instance/connect/${instanceName}?number=${cleanPhone}`,
                { headers: { apikey: apiKey }, timeout: 4000 }
              );
              pairingCode = resConnectRetry.data?.code || resConnectRetry.data?.pairingCode;
            } else {
              const resConnectRetry = await axios.post(
                `${url}/instance/connect/${instanceName}`,
                {},
                { headers: { apikey: apiKey }, timeout: 4000 }
              );
              qrcode = resConnectRetry.data?.code || resConnectRetry.data?.qrcode?.base64 || resConnectRetry.data?.base64;
            }
          } catch (e) {}
        }
      }

      const result = {
        status: 'DISCONNECTED',
        qrcode,
        pairingCode,
      };

      WhatsAppService.statusCache.set(cacheKey, { ...result, timestamp: now });
      return result;
    } catch (error: any) {
      logger.error(`Erro ao consultar status do WhatsApp para ${instanceName}:`, error.message || error);
      const result = { status: 'DISCONNECTED' };
      // Cacheia erro por 5s também para não afogar
      WhatsAppService.statusCache.set(cacheKey, { ...result, timestamp: now });
      return result;
    }
  }

  async createInstance(
    url: string,
    apiKey: string,
    instanceName: string
  ): Promise<boolean> {
    try {
      await axios.post(
        `${url}/instance/create`,
        {
          instanceName,
          token: apiKey, // define a apikey como token da própria instância para simplificar
          qrcode: true,
        },
        {
          headers: { apikey: apiKey },
        }
      );
      logger.info(`Instância ${instanceName} criada com sucesso na Evolution API.`);
      return true;
    } catch (error: any) {
      logger.error(`Erro ao criar instância ${instanceName}:`, error.response?.data || error.message);
      return false;
    }
  }

  async disconnectInstance(
    url: string,
    apiKey: string,
    instanceName: string
  ): Promise<boolean> {
    try {
      // Limpa cache
      const cacheKey = `${url}#${instanceName}`;
      WhatsAppService.statusCache.delete(cacheKey);

      await axios.delete(`${url}/instance/logout/${instanceName}`, {
        headers: { apikey: apiKey },
      });
      logger.info(`Instância ${instanceName} desconectada (logout) com sucesso.`);
      return true;
    } catch (error: any) {
      // Tenta delete se logout falhar
      try {
        await axios.delete(`${url}/instance/delete/${instanceName}`, {
          headers: { apikey: apiKey },
        });
        return true;
      } catch (err: any) {
        logger.error(`Erro ao desconectar instância ${instanceName}:`, err.message);
        return false;
      }
    }
  }

  async sendText(
    url: string,
    apiKey: string,
    instanceName: string,
    to: string,
    text: string
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      const cleanedPhone = this.cleanNumber(to);
      const response = await axios.post(
        `${url}/message/sendText/${instanceName}`,
        {
          number: cleanedPhone,
          text: text,
        },
        {
          headers: {
            apikey: apiKey,
            'Content-Type': 'application/json',
          },
        }
      );

      // Evolution API costuma retornar algo como { key: { id: "..." } } ou id direto
      const msgId = response.data?.key?.id || response.data?.id;
      logger.info(`Mensagem de WhatsApp enviada com sucesso para ${cleanedPhone}. ID: ${msgId}`);
      return { success: true, messageId: msgId };
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || error.message || String(error);
      logger.error(`Erro ao enviar WhatsApp para ${to} via Evolution API:`, errorMsg);
      return { success: false, error: errorMsg };
    }
  }
}
