import api from './api';

export interface SendMessagePayload {
  opportunityId?: string;
  clientCompanyId?: string;
  canal: 'EMAIL' | 'WHATSAPP';
  destinatario: string;
  assunto?: string;
  conteudo: string;
}

export const messageSendService = {
  send: async (payload: SendMessagePayload): Promise<{ success: boolean; logId: string; message: string }> => {
    const response = await api.post('/messages/send', payload);
    return response.data;
  },

  sendAuto: async (payload: SendMessagePayload): Promise<{ success: boolean; logId: string; message: string }> => {
    const response = await api.post('/messages/send-auto', payload);
    return response.data;
  }
};
