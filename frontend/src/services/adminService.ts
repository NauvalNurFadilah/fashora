import api from './api';
import type { Order } from '../types/order';
import type { Voucher } from '../types/product';

export const adminService = {
  async getDashboard() {
    const { data } = await api.get('/admin/dashboard');
    return data.data;
  },
  async createProduct(payload: Record<string, unknown>) {
    const { data } = await api.post('/products', payload);
    return data;
  },
  async updateProduct(id: number, payload: Record<string, unknown>) {
    const { data } = await api.put(`/products/${id}`, payload);
    return data;
  },
  async deleteProduct(id: number) {
    const { data } = await api.delete(`/products/${id}`);
    return data;
  },
  async createCategory(payload: { name: string; description?: string; image_url?: string }) {
    const { data } = await api.post('/categories', payload);
    return data;
  },
  async updateCategory(id: number, payload: { name: string; description?: string; image_url?: string }) {
    const { data } = await api.put(`/categories/${id}`, payload);
    return data;
  },
  async deleteCategory(id: number) {
    const { data } = await api.delete(`/categories/${id}`);
    return data;
  },
  async createBrand(payload: { name: string; description?: string; logo_url?: string }) {
    const { data } = await api.post('/brands', payload);
    return data;
  },
  async updateBrand(id: number, payload: { name: string; description?: string; logo_url?: string }) {
    const { data } = await api.put(`/brands/${id}`, payload);
    return data;
  },
  async deleteBrand(id: number) {
    const { data } = await api.delete(`/brands/${id}`);
    return data;
  },
  async getAllOrders(status = 'all') {
    const { data } = await api.get<{ success: boolean; data: Order[] }>('/admin/orders', {
      params: { status },
    });
    return data.data;
  },
  async updateOrderStatus(id: number, payload: { status?: string; tracking_number?: string }) {
    const { data } = await api.put(`/admin/orders/${id}/status`, payload);
    return data;
  },
  async getAllPayments() {
    const { data } = await api.get('/admin/payments');
    return data.data;
  },
  async verifyPayment(id: number, transaction_status = 'settlement') {
    const { data } = await api.put(`/admin/payments/${id}/verify`, { transaction_status });
    return data;
  },
  async getCustomers() {
    const { data } = await api.get('/admin/customers');
    return data.data;
  },
  async getCustomerDetail(id: number) {
    const { data } = await api.get(`/admin/customers/${id}`);
    return data.data;
  },
  async getActivityLogs() {
    const { data } = await api.get('/admin/activity-logs');
    return data.data;
  },
  async getVouchers() {
    const { data } = await api.get<{ success: boolean; data: Voucher[] }>('/vouchers');
    return data.data;
  },
  async createVoucher(payload: Record<string, unknown>) {
    const { data } = await api.post('/vouchers', payload);
    return data;
  },
  async updateVoucher(id: number, payload: Record<string, unknown>) {
    const { data } = await api.put(`/vouchers/${id}`, payload);
    return data;
  },
  async deleteVoucher(id: number) {
    const { data } = await api.delete(`/vouchers/${id}`);
    return data;
  },
  async getInventoryLogs() {
    const { data } = await api.get('/admin/inventory/logs');
    return data.data;
  },
  async adjustInventory(payload: { product_id: number; change_amount: number; reason: string }) {
    const { data } = await api.post('/admin/inventory/adjust', payload);
    return data;
  },
  async getReports() {
    const { data } = await api.get('/admin/reports');
    return data.data;
  },
  async getSettings() {
    const { data } = await api.get< { success: boolean; data: Record<string, string> }>('/admin/settings');
    return data.data;
  },
  async updateSettings(payload: Record<string, string>) {
    const { data } = await api.put('/admin/settings', payload);
    return data;
  },
};
