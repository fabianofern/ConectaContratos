import api from './api';
import { AutomationConfig } from '../types';

export const automationConfigService = {
  list: async (): Promise<AutomationConfig[]> => {
    const response = await api.get('/automations/configs');
    return response.data;
  },

  getStats: async () => {
    const response = await api.get('/automations/configs/stats');
    return response.data;
  },

  getById: async (id: string): Promise<AutomationConfig> => {
    const response = await api.get(`/automations/configs/${id}`);
    return response.data;
  },

  create: async (data: Partial<AutomationConfig>): Promise<AutomationConfig> => {
    const response = await api.post('/automations/configs', data);
    return response.data;
  },

  update: async (id: string, data: Partial<AutomationConfig>): Promise<AutomationConfig> => {
    const response = await api.put(`/automations/configs/${id}`, data);
    return response.data;
  },

  updateStatus: async (id: string, ativa: boolean): Promise<AutomationConfig> => {
    const response = await api.patch(`/automations/configs/${id}/status`, { ativa });
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/automations/configs/${id}`);
  },

  executeNow: async (id: string): Promise<{ message: string; logId: string }> => {
    const response = await api.post(`/automations/configs/${id}/execute`);
    return response.data;
  },

  cancelExecution: async (logId: string): Promise<void> => {
    await api.post(`/automations/executions/${logId}/cancel`);
  },

  getExecutionStatus: async (logId: string) => {
    const response = await api.get(`/automations/executions/${logId}/status`);
    return response.data;
  }
};
