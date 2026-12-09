import api from './api';

export const paymentService = {
  async getQrConfig() {
    const { data } = await api.get<{ success: boolean; data: { qr_image_url: string } }>(
      '/payments/qr'
    );
    return data.data;
  },
  async createPayment(orderId: number | string, amount?: number) {
    const { data } = await api.post<{
      success: boolean;
      token: string;
      redirect_url: string;
      midtrans_order_id: string;
      is_simulated?: boolean;
      qr_image_url?: string;
    }>('/payments/create', { orderId, amount });
    return data;
  },
  async simulatePayment(orderId: number | string, paymentType: string) {
    const { data } = await api.post('/payments/simulate', { orderId, paymentType });
    return data;
  },
  async getPaymentByOrder(orderId: number | string) {
    const { data } = await api.get(`/payments/order/${orderId}`);
    return data.data;
  },
};
