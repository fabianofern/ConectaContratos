import api from './api';
import { MemberRole, MemberStatus } from '../types';

export const userService = {
  async list() {
    try {
      const response = await api.get('/users');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Erro ao listar usuários');
    }
  },

  async create(data: { name: string; email: string; role: MemberRole }) {
    try {
      const response = await api.post('/users', data);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Erro ao criar usuário');
    }
  },

  async updateRole(id: string, role: MemberRole) {
    try {
      const response = await api.patch(`/users/${id}/role`, { role });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Erro ao atualizar perfil');
    }
  },

  async updateStatus(id: string, status: MemberStatus) {
    try {
      const response = await api.patch(`/users/${id}/status`, { status });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Erro ao atualizar status');
    }
  },

  async resetPassword(id: string) {
    try {
      const response = await api.post(`/users/${id}/reset-password`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Erro ao resetar senha');
    }
  }
};
