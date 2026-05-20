import api from './api';
import { Opportunity, OpportunityStatus } from '../types';

export const opportunityService = {
  create: async (data: any): Promise<Opportunity> => {
    const response = await api.post('/opportunities', data);
    return response.data;
  },

  list: async (filters?: { status?: OpportunityStatus[]; excludeStatus?: OpportunityStatus[] }): Promise<Opportunity[]> => {
    const params = new URLSearchParams();
    if (filters?.status?.length) params.append('status', filters.status.join(','));
    if (filters?.excludeStatus?.length) params.append('excludeStatus', filters.excludeStatus.join(','));
    
    const response = await api.get(`/opportunities?${params.toString()}`);
    return response.data;
  },

  get: async (id: string): Promise<Opportunity> => {
    const response = await api.get(`/opportunities/${id}`);
    return response.data;
  },

  update: async (id: string, data: any): Promise<Opportunity> => {
    const response = await api.put(`/opportunities/${id}`, data);
    return response.data;
  },

  updateStatus: async (id: string, data: { estado: OpportunityStatus; motivoPerda?: string; comissaoNota?: string; valorFechado?: number }): Promise<Opportunity> => {
    const response = await api.patch(`/opportunities/${id}/status`, data);
    return response.data;
  },

  archive: async (id: string): Promise<void> => {
    await api.delete(`/opportunities/${id}`);
  },

  checkExists: async (contractId: string): Promise<boolean> => {
    const response = await api.get(`/opportunities/check/${contractId}`);
    return response.data.exists;
  },
  
  exportCsv: (filters?: { status?: OpportunityStatus[]; excludeStatus?: OpportunityStatus[] }): string => {
    const params = new URLSearchParams();
    if (filters?.status?.length) params.append('status', filters.status.join(','));
    if (filters?.excludeStatus?.length) params.append('excludeStatus', filters.excludeStatus.join(','));
    
    // Using api default baseURL to build the full url
    return `${api.defaults.baseURL}/opportunities/export?${params.toString()}`;
  }
};
