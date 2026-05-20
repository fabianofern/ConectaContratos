import api from './api';
import { Contact } from '../types';

export const contactService = {
  create: async (opportunityId: string, data: any): Promise<Contact> => {
    const response = await api.post(`/opportunities/${opportunityId}/contacts`, data);
    return response.data;
  },

  list: async (opportunityId: string): Promise<Contact[]> => {
    const response = await api.get(`/opportunities/${opportunityId}/contacts`);
    return response.data;
  }
};
