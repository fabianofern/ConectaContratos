import api from './api';

export interface MessageLog {
  id: string;
  configId: string;
  opportunityId?: string;
  clientCompanyId?: string;
  canal: 'EMAIL' | 'WHATSAPP';
  tipo: 'MANUAL' | 'AUTOMATICO';
  destinatario: string;
  assunto?: string;
  conteudo: string;
  status: 'PENDENTE' | 'ENVIADO' | 'ERRO';
  erro?: string;
  sentAt?: string;
  createdAt: string;
}

export const messageLogService = {
  listLogs: async (limit = 50, offset = 0): Promise<MessageLog[]> => {
    const response = await api.get('/messages/logs', {
      params: { limit, offset }
    });
    return response.data;
  },

  getLogById: async (id: string): Promise<MessageLog> => {
    const response = await api.get(`/messages/logs/${id}`);
    return response.data;
  },

  retryLog: async (id: string): Promise<{ success: boolean; log: MessageLog }> => {
    const response = await api.post(`/messages/logs/${id}/retry`);
    return response.data;
  }
};
