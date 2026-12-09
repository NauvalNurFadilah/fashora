import api from './api';
import type { Product, Review } from '../types/product';
import type { NotificationItem, User, UserAddress } from '../types/user';

export const customerService = {
  async getDashboardSummary() {
    const { data } = await api.get('/user/dashboard');
    return data.data;
  },
  async getProfile() {
    const { data } = await api.get<{ success: boolean; data: User }>('/user/profile');
    return data.data;
  },
  async updateProfile(payload: Partial<User>) {
    const { data } = await api.put<{ success: boolean; data: User; message: string }>(
      '/user/profile',
      payload
    );
    return data;
  },
  async changePassword(payload: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) {
    const { data } = await api.put('/user/password', payload);
    return data;
  },
  async getWishlist() {
    const { data } = await api.get<{ success: boolean; data: Product[] }>('/wishlist');
    return data.data;
  },
  async addToWishlist(product_id: number) {
    const { data } = await api.post('/wishlist', { product_id });
    return data;
  },
  async removeFromWishlist(productId: number) {
    const { data } = await api.delete(`/wishlist/${productId}`);
    return data;
  },
  async moveWishlistToCart(productId: number) {
    const { data } = await api.post(`/wishlist/${productId}/move-to-cart`);
    return data;
  },
  async getAddresses() {
    const { data } = await api.get<{ success: boolean; data: UserAddress[] }>('/addresses');
    return data.data;
  },
  async createAddress(payload: Omit<UserAddress, 'id' | 'user_id'>) {
    const { data } = await api.post('/addresses', payload);
    return data;
  },
  async updateAddress(id: number, payload: Partial<UserAddress>) {
    const { data } = await api.put(`/addresses/${id}`, payload);
    return data;
  },
  async setPrimaryAddress(id: number) {
    const { data } = await api.put(`/addresses/${id}/primary`);
    return data;
  },
  async deleteAddress(id: number) {
    const { data } = await api.delete(`/addresses/${id}`);
    return data;
  },
  async getMyReviews() {
    const { data } = await api.get<{ success: boolean; data: Review[] }>('/reviews/my');
    return data.data;
  },
  async createReview(payload: {
    product_id: number;
    order_id?: number;
    rating: number;
    comment: string;
    photo_url?: string;
  }) {
    const { data } = await api.post('/reviews', payload);
    return data;
  },
  async updateReview(id: number, payload: { rating?: number; comment?: string; photo_url?: string }) {
    const { data } = await api.put(`/reviews/${id}`, payload);
    return data;
  },
  async deleteReview(id: number) {
    const { data } = await api.delete(`/reviews/${id}`);
    return data;
  },
  async getNotifications() {
    const { data } = await api.get<{
      success: boolean;
      data: { items: NotificationItem[]; unread_count: number };
    }>('/notifications');
    return data.data;
  },
  async markNotificationRead(id: number) {
    await api.put(`/notifications/${id}/read`);
  },
  async markAllNotificationsRead() {
    await api.put('/notifications/read-all');
  },
  async uploadImage(file: File) {
    const formData = new FormData();
    formData.append('image', file);
    const { data } = await api.post<{
      success: boolean;
      data: { url: string; relativeUrl: string };
    }>('/upload/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },
};
