export interface Category {
  id: number;
  name: string;
  slug: string;
  parent_id?: number | null;
  image_url?: string | null;
  description?: string | null;
  product_count?: number;
}

export interface Brand {
  id: number;
  name: string;
  slug: string;
  logo_url?: string | null;
  description?: string | null;
  product_count?: number;
}

export interface ProductImage {
  id: number;
  product_id: number;
  image_url: string;
  is_primary: boolean;
  sort_order?: number;
}

export interface ProductVariant {
  id: number;
  product_id: number;
  size: string;
  color: string;
  color_hex: string;
  stock: number;
  price_adjustment?: number;
  sku?: string;
}

export interface Review {
  id: number;
  product_id: number;
  user_id: number;
  order_id?: number | null;
  rating: number;
  comment: string;
  photo_url?: string | null;
  user_name?: string;
  user_avatar?: string | null;
  product_name?: string;
  product_image?: string | null;
  product_slug?: string;
  created_at: string;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  discount_price: number | null;
  stock: number;
  sold_count: number;
  rating_avg: number;
  review_count: number;
  image_url: string | null;
  category_id: number | null;
  category_name?: string | null;
  category_slug?: string | null;
  brand_id: number | null;
  brand_name?: string | null;
  brand_slug?: string | null;
  gender_tag: 'Pria' | 'Wanita' | 'Unisex' | 'Anak';
  is_new_arrival: boolean;
  is_best_seller: boolean;
  is_flash_sale: boolean;
  flash_sale_end?: string | null;
  is_trending: boolean;
  is_active: boolean;
  created_at: string;
  images?: ProductImage[];
  variants?: ProductVariant[];
  reviews?: Review[];
  related?: Product[];
}

export interface Banner {
  id: number;
  title: string;
  subtitle: string | null;
  image_url: string;
  cta_text: string;
  cta_link: string;
  position: 'hero' | 'promo' | 'category';
}

export interface Voucher {
  id: number;
  code: string;
  title: string;
  discount_type: 'percentage' | 'fixed' | 'free_shipping';
  discount_value: number;
  min_purchase: number;
  max_discount: number | null;
  usage_limit?: number;
  used_count?: number;
  start_date?: string;
  end_date: string;
  is_active?: boolean;
}
