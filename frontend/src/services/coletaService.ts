import api from './api';

export const coletaService = {
  async executarManual() {
    const response = await api.post('/coleta/executar');
    return response.data;
  },

  async cancelar() {
    const response = await api.post('/coleta/cancelar');
    return response.data;
  },

  async listarHistorico() {
    const response = await api.get('/coleta/historico');
    return response.data;
  },

  async limparVencidos() {
    const response = await api.post('/coleta/limpar-vencidos');
    return response.data;
  },
};
