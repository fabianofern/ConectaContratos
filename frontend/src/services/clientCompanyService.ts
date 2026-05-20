import api from './api';
import { ClientCompany } from '../types';

export const clientCompanyService = {
  create: async (data: any): Promise<ClientCompany> => {
    const response = await api.post('/client-companies', data);
    return response.data;
  },

  list: async (): Promise<ClientCompany[]> => {
    const response = await api.get('/client-companies');
    return response.data;
  },

  update: async (id: string, data: any): Promise<ClientCompany> => {
    const response = await api.put(`/client-companies/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/client-companies/${id}`);
  }
};
