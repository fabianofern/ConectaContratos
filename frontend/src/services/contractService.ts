import api from './api';
import { ApiResponse, Contract, PaginatedResponse } from '../types';

export const contractService = {
  list: async (filters: any = {}): Promise<ApiResponse<PaginatedResponse<Contract>>> => {
    const response = await api.get('/contracts', { params: filters });
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<Contract>> => {
    const response = await api.get(`/contracts/${id}`);
    return response.data;
  },

  fetchFromPNCP: async (dataInicial: string, dataFinal: string, filters: any = {}): Promise<ApiResponse<any>> => {
    const response = await api.post('/contracts/fetch', { dataInicial, dataFinal, ...filters });
    return response.data;
  },


  cancelFetch: async (): Promise<ApiResponse<any>> => {
    const response = await api.post('/contracts/fetch/cancel');
    return response.data;
  },

};

