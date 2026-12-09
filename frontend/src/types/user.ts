export type UserRole = 'customer' | 'admin';

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  avatar_url?: string | null;
  gender?: 'Laki-laki' | 'Perempuan' | 'Lainnya' | null;
  birth_date?: string | null;
  created_at?: string;
}

export interface UserAddress {
  id: number;
  user_id: number;
  label: 'Rumah' | 'Kantor' | 'Lainnya';
  recipient_name: string;
  phone: string;
  address_line: string;
  city: string;
  province: string;
  postal_code: string;
  is_primary: boolean;
}

export interface NotificationItem {
  id: number;
  user_id: number;
  type: 'payment' | 'order' | 'shipping' | 'promo' | 'completed';
  title: string;
  message: string;
  is_read: boolean;
  link?: string | null;
  created_at: string;
}
