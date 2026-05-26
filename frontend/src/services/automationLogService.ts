import api from './api';
import { AutomationLog } from '../types';

export const automationLogService = {
  list: async (configId?: string): Promise<AutomationLog[]> => {
    const params = configId ? { configId } : {};
    const response = await api.get('/automations/logs', { params });
    return response.data;
  },

  getById: async (id: string): Promise<AutomationLog> => {
    const response = await api.get(`/automations/logs/${id}`);
    return response.data;
  }
};
