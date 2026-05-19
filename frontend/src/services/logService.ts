import api from './api';

export interface LogEntry {
  id: string;
  contractId: string | null;
  operation: 'API_FETCH' | 'PDF_DOWNLOAD' | 'TEXT_EXTRACTION' | 'NOTIFICATION';
  errorMessage: string;
  createdAt: string;
  resolved: boolean;
  contract?: {
    numeroControlePNCP: string;
    nomeRazaoSocialFornecedor: string;
  };
}

export const logService = {
  getLogs: async (params?: { resolved?: boolean; operation?: string }): Promise<LogEntry[]> => {
    const response = await api.get('/logs', { params });
    return response.data;
  },

  resolveLog: async (id: string): Promise<LogEntry> => {
    const response = await api.patch(`/logs/${id}/resolve`);
    return response.data;
  }
};
