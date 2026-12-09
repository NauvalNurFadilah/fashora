export type OrderStatus = 'unpaid' | 'processing' | 'shipped' | 'completed' | 'cancelled';

export interface CartItem {
  id: number;
  cart_id: number;
  product_id: number;
  variant_id: number | null;
  size: string;
  color: string;
  quantity: number;
  is_selected: boolean;
  product_name: string;
  product_slug: string;
  price: number;
  discount_price: number | null;
  final_price: number;
  product_stock: number;
  image_url: string | null;
  brand_name?: string | null;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number | null;
  variant_id: number | null;
  product_name: string;
  product_image: string | null;
  size: string;
  color: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: number;
  order_number: string;
  user_id: number;
  recipient_name: string;
  recipient_phone: string;
  shipping_address: string;
  courier: string;
  shipping_service: string;
  shipping_cost: number;
  voucher_code: string | null;
  discount_amount: number;
  subtotal: number;
  total_amount: number;
  payment_method: string;
  status: OrderStatus;
  notes?: string | null;
  tracking_number?: string | null;
  shipment_status?: string | null;
  payment_status?: string | null;
  payment_type?: string | null;
  snap_token?: string | null;
  redirect_url?: string | null;
  paid_at?: string | null;
  shipped_at?: string | null;
  delivered_at?: string | null;
  customer_name?: string;
  customer_email?: string;
  created_at: string;
  items?: OrderItem[];
}
