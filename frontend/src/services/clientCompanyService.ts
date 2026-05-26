import api from './api';
import { ClientCompany, Opportunity } from '../types';

export interface CreateClientCompanyDTO {
  nome: string;
  email: string;
  whatsapp?: string;
  produtosInteresse: string[];
  anotacoes?: string;
}

export interface UpdateClientCompanyDTO {
  nome?: string;
  email?: string;
  whatsapp?: string;
  produtosInteresse?: string[];
  anotacoes?: string;
  ativo?: boolean;
}

export interface ClientCompanyStats {
  totalOportunidades: number;
  totalAutomacoes: number;
}

export const clientCompanyService = {
  create: async (data: CreateClientCompanyDTO): Promise<ClientCompany> => {
    const response = await api.post('/client-companies', data);
    return response.data;
  },

  list: async (filters?: { search?: string; produto?: string; status?: string }): Promise<ClientCompany[]> => {
    const params = new URLSearchParams();
    if (filters?.search) params.append('search', filters.search);
    if (filters?.produto) params.append('produto', filters.produto);
    if (filters?.status) params.append('status', filters.status);

    const response = await api.get(`/client-companies?${params.toString()}`);
    return response.data;
  },

  getById: async (id: string): Promise<ClientCompany> => {
    const response = await api.get(`/client-companies/${id}`);
    return response.data;
  },

  update: async (id: string, data: UpdateClientCompanyDTO): Promise<ClientCompany> => {
    const response = await api.put(`/client-companies/${id}`, data);
    return response.data;
  },

  updateStatus: async (id: string, ativo: boolean): Promise<ClientCompany> => {
    const response = await api.patch(`/client-companies/${id}/status`, { ativo });
    return response.data;
  },

  softDelete: async (id: string): Promise<ClientCompany> => {
    const response = await api.delete(`/client-companies/${id}`);
    return response.data;
  },

  getOpportunities: async (id: string): Promise<Opportunity[]> => {
    const response = await api.get(`/client-companies/${id}/opportunities`);
    return response.data;
  },

  getStats: async (id: string): Promise<ClientCompanyStats> => {
    const response = await api.get(`/client-companies/${id}/stats`);
    return response.data;
  },

  exportCsv: async (): Promise<void> => {
    const response = await api.get('/client-companies/export', { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'clientes.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};
