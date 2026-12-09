import api from './api';
import type { User } from '../types/user';

export interface AuthResponse {
  token: string;
  user: User;
}

export const authService = {
  async login(payload: { email: string; password: string; rememberMe?: boolean }) {
    const { data } = await api.post<{ success: boolean; data: AuthResponse; message: string }>(
      '/auth/login',
      payload
    );
    return data;
  },
  async register(payload: {
    name: string;
    email: string;
    phone?: string;
    password: string;
    confirmPassword: string;
    agreeTerms: boolean;
  }) {
    const { data } = await api.post<{ success: boolean; data: AuthResponse; message: string }>(
      '/auth/register',
      payload
    );
    return data;
  },
  async forgotPassword(email: string) {
    const { data } = await api.post('/auth/forgot-password', { email });
    return data;
  },
  async resetPassword(payload: {
    email: string;
    token?: string;
    newPassword: string;
    confirmPassword: string;
  }) {
    const { data } = await api.post('/auth/reset-password', payload);
    return data;
  },
  async logout() {
    await api.post('/auth/logout');
  },
  async getMe() {
    const { data } = await api.get<{ success: boolean; data: User }>('/auth/me');
    return data.data;
  },
};
