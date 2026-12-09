import api from './api';
import type { Banner, Brand, Category, Product, Voucher } from '../types/product';

export interface HomeContentResponse {
  banners: Banner[];
  categories: Category[];
  new_arrivals: Product[];
  best_sellers: Product[];
  flash_sale: Product[];
  trending: Product[];
  vouchers: Voucher[];
}

export interface ProductQueryParams {
  search?: string;
  category?: string;
  brand?: string;
  minPrice?: string | number;
  maxPrice?: string | number;
  size?: string;
  color?: string;
  gender?: string;
  sort?: string;
  is_new_arrival?: string;
  is_best_seller?: string;
  is_flash_sale?: string;
  is_trending?: string;
  include_inactive?: string;
  page?: number;
  limit?: number;
}

export const productService = {
  async getHomeContent() {
    const { data } = await api.get<{ success: boolean; data: HomeContentResponse }>('/home');
    return data.data;
  },
  async subscribeNewsletter(email: string) {
    const { data } = await api.post('/home/newsletter', { email });
    return data;
  },
  async getProducts(params: ProductQueryParams = {}) {
    const { data } = await api.get<{
      success: boolean;
      data: Product[];
      meta: { page: number; limit: number; total: number; totalPages: number };
    }>('/products', { params });
    return data;
  },
  async getProductById(idOrSlug: string | number) {
    const { data } = await api.get<{ success: boolean; data: Product }>(
      `/products/${idOrSlug}`
    );
    return data.data;
  },
  async getCategories() {
    const { data } = await api.get<{ success: boolean; data: Category[] }>('/categories');
    return data.data;
  },
  async getBrands() {
    const { data } = await api.get<{ success: boolean; data: Brand[] }>('/brands');
    return data.data;
  },
  async getActiveVouchers() {
    const { data } = await api.get<{ success: boolean; data: Voucher[] }>('/vouchers/active');
    return data.data;
  },
  async validateVoucher(code: string, subtotal: number, shipping_cost = 0) {
    const { data } = await api.post<{
      success: boolean;
      data: { voucher: Voucher; discount_amount: number };
      message: string;
    }>('/vouchers/validate', { code, subtotal, shipping_cost });
    return data;
  },
};
