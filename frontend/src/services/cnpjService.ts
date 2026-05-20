import api from './api';

export const cnpjService = {
  lookup: async (cnpj: string): Promise<any> => {
    const response = await api.get(`/cnpj/${cnpj}/lookup`);
    return response.data;
  }
};
