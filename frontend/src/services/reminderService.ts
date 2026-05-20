import api from './api';
import { Reminder } from '../types';

export const reminderService = {
  create: async (opportunityId: string, data: any): Promise<Reminder> => {
    const response = await api.post(`/opportunities/${opportunityId}/reminders`, data);
    return response.data;
  },

  list: async (): Promise<Reminder[]> => {
    const response = await api.get('/reminders');
    return response.data;
  },

  complete: async (id: string): Promise<Reminder> => {
    const response = await api.patch(`/reminders/${id}/complete`);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/reminders/${id}`);
  }
};
