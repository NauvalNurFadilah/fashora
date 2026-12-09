import api from './api';
import type { Order } from '../types/order';

export const orderService = {
  async createOrder(payload: {
    address_id?: number;
    recipient_name?: string;
    recipient_phone?: string;
    shipping_address?: string;
    courier: string;
    shipping_service: string;
    voucher_code?: string;
    payment_method: string;
    notes?: string;
    direct_items?: Array<{
      product_id: number;
      variant_id?: number | null;
      size: string;
      color: string;
      quantity: number;
    }>;
  }) {
    const { data } = await api.post<{
      success: boolean;
      data: {
        id: number;
        order_number: string;
        subtotal: number;
        shipping_cost: number;
        discount_amount: number;
        total_amount: number;
      };
      message: string;
    }>('/orders', payload);
    return data.data;
  },
  async getMyOrders(status = 'all') {
    const { data } = await api.get<{ success: boolean; data: Order[] }>('/orders/my', {
      params: { status },
    });
    return data.data;
  },
  async getOrderDetail(id: string | number) {
    const { data } = await api.get<{ success: boolean; data: Order }>(`/orders/${id}`);
    return data.data;
  },
  async cancelOrder(id: number) {
    const { data } = await api.put(`/orders/${id}/cancel`);
    return data;
  },
  async confirmOrderReceived(id: number) {
    const { data } = await api.put(`/orders/${id}/complete`);
    return data;
  },
};
