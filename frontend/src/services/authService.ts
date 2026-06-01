import api from './api';

export interface User {
  id: string;
  name: string;
  email: string;
  plano: string;
  leadsPorDia?: number;
  forcePasswordChange?: boolean;
  role?: 'ADMIN' | 'MEMBRO' | 'VISITANTE';
}

export interface AuthResponse {
  success: boolean;
  data?: {
    user: User;
    token: string;
    permissions?: Record<string, boolean>;
    visibleTabs?: string[];
  };
  error?: {
    message: string;
  };
}

export const authService = {
  async login(credentials: any): Promise<AuthResponse> {
    try {
      const response = await api.post('/auth/login', credentials);
      if (response.data.success) {
        localStorage.setItem('token', response.data.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.data.user));
      }
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: {
          message: error.response?.data?.error || 'Erro ao fazer login',
        },
      };
    }
  },

  async register(data: any): Promise<AuthResponse> {
    try {
      const response = await api.post('/auth/register', data);
      if (response.data.success) {
        localStorage.setItem('token', response.data.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.data.user));
      }
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: {
          message: error.response?.data?.error || 'Erro ao criar conta',
        },
      };
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('permissions');
    localStorage.removeItem('visibleTabs');
    window.location.href = '/login';
  },

  getToken: () => localStorage.getItem('token'),
  
  getUser: (): User | null => {
    try {
      const user = localStorage.getItem('user');
      if (!user || user === 'undefined') return null;
      return JSON.parse(user);
    } catch (error) {
      console.error('Erro ao recuperar usuário:', error);
      return null;
    }
  },

  isAuthenticated: () => !!localStorage.getItem('token'),

  async getMe(): Promise<AuthResponse> {
    try {
      const response = await api.get('/auth/me');
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: {
          message: error.response?.data?.error || 'Erro ao buscar dados do usuário',
        },
      };
    }
  },

  async changePasswordRequired(newPassword: string): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      const response = await api.post('/auth/change-password-required', { newPassword });
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || 'Erro ao alterar senha',
      };
    }
  },
};
