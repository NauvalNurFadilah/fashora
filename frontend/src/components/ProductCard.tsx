import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import type { Product } from '../types/product';
import { formatRupiah } from '../utils/format';

interface ProductCardProps {
  product: Product;
  onAddToWishlist?: (productId: number) => void;
  onQuickAdd?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToWishlist,
  onQuickAdd,
}) => {
  const finalPrice = product.discount_price || product.price;
  const hasDiscount =
    product.discount_price !== null &&
    Number(product.discount_price) < Number(product.price);
  const discountPct = hasDiscount
    ? Math.round(
        ((Number(product.price) - Number(product.discount_price)) / Number(product.price)) * 100
      )
    : 0;

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF] transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-[4/5] overflow-hidden bg-[#F8F5F0]">
        <Link to={`/product/${product.id}`} className="block h-full w-full">
          <img
            src={
              product.image_url ||
              'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80'
            }
            alt={product.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>

        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.is_flash_sale && (
            <span className="rounded-full bg-[#171717] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#FFFFFF]">
              Flash Sale
            </span>
          )}
          {hasDiscount && (
            <span className="rounded-full bg-[#E8DFD3] px-2.5 py-1 text-[10px] font-semibold text-[#171717]">
              -{discountPct}%
            </span>
          )}
          {product.is_new_arrival && !product.is_flash_sale && (
            <span className="rounded-full bg-[#FFFFFF]/90 px-2.5 py-1 text-[10px] font-semibold text-[#171717]">
              New
            </span>
          )}
        </div>

        {onAddToWishlist && (
          <button
            type="button"
            onClick={() => onAddToWishlist(product.id)}
            className="absolute right-3 top-3 rounded-full bg-[#FFFFFF]/90 p-2 text-[#171717] shadow-sm transition hover:bg-[#171717] hover:text-[#FFFFFF]"
            title="Simpan ke Wishlist"
          >
            <Heart className="h-4 w-4" />
          </button>
        )}

        {onQuickAdd && product.stock > 0 && (
          <button
            type="button"
            onClick={() => onQuickAdd(product)}
            className="absolute bottom-3 left-3 right-3 flex items-center justify-center gap-2 rounded-full bg-[#171717]/90 py-2 text-xs font-semibold text-[#FFFFFF] opacity-0 backdrop-blur-sm transition group-hover:opacity-100 hover:bg-[#171717]"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Tambah ke Keranjang
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-[#777777]">
          <span>{product.category_name || 'Fashion'}</span>
          <span className="flex items-center gap-1 text-[#171717]">
            <Star className="h-3 w-3 fill-[#171717]" />
            {Number(product.rating_avg || 5).toFixed(1)}
          </span>
        </div>

        <Link
          to={`/product/${product.id}`}
          className="mt-1.5 line-clamp-2 text-sm font-semibold text-[#171717] hover:underline"
        >
          {product.name}
        </Link>

        <p className="mt-0.5 text-xs text-[#777777]">{product.brand_name || 'Fashora Studio'}</p>

        <div className="mt-auto pt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-[#171717]">
              {formatRupiah(finalPrice)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-[#777777] line-through">
                {formatRupiah(product.price)}
              </span>
            )}
          </div>
          <p className="mt-1 text-[11px] text-[#777777]">
            {product.sold_count || 0} terjual &bull; Stok {product.stock}
          </p>
        </div>
      </div>
    </div>
  );
};
