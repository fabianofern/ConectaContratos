import api from './api';

export const dashboardService = {
  getStats: async (): Promise<any> => {
    const response = await api.get('/opportunities/dashboard/stats');
    return response.data;
  },

  getPipeline: async (): Promise<any> => {
    const response = await api.get('/opportunities/dashboard/pipeline');
    return response.data;
  },

  getReminders: async (): Promise<any[]> => {
    const response = await api.get('/opportunities/dashboard/reminders');
    return response.data;
  }
};
