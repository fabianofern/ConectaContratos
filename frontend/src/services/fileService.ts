import api from './api';

export const fileService = {
  async extractText(fileId: string) {
    const response = await api.post(`/files/${fileId}/extract`);
    return response.data;
  },

  async searchKeywords(fileId: string, keywords: string[]) {
    const response = await api.post(`/files/${fileId}/search`, { keywords });
    return response.data;
  },

  async downloadFiles(contractId: string) {
    const response = await api.post(`/files/contracts/${contractId}/download`);
    return response.data;
  },
};
