import api from './api';

export interface MessageConfig {
  id: string;
  userId: string;
  emailApiKey?: string;
  emailFrom?: string;
  emailName?: string;
  emailActive: boolean;
  whatsappUrl?: string;
  whatsappApiKey?: string;
  whatsappInstanceName?: string;
  whatsappInstanceStatus?: string;
  whatsappNumber?: string;
  whatsappActive: boolean;
  autoEvents?: {
    oportunidadeCriada?: boolean;
    oportunidadeGanhou?: boolean;
    lembreteVencendo?: boolean;
    erroColeta?: boolean;
  };
  createdAt: string;
  updatedAt: string;
}

export const messageConfigService = {
  getConfig: async (): Promise<MessageConfig> => {
    const response = await api.get('/messages/configs');
    return response.data;
  },

  updateConfig: async (data: Partial<MessageConfig>): Promise<MessageConfig> => {
    const response = await api.put('/messages/configs', data);
    return response.data;
  },

  getWhatsappStatus: async (phoneNumber?: string): Promise<{ status: string; number?: string; qrcode?: string; pairingCode?: string }> => {
    const response = await api.get('/messages/whatsapp/status', {
      params: phoneNumber ? { number: phoneNumber } : undefined
    });
    return response.data;
  },

  disconnectWhatsapp: async (): Promise<{ success: boolean }> => {
    const response = await api.post('/messages/whatsapp/disconnect');
    return response.data;
  },

  testEmailSend: async (to: string): Promise<{ success: boolean; messageId?: string }> => {
    const response = await api.post('/messages/email/test', { to });
    return response.data;
  }
};
