import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { customerService } from '../../services/customerService';
import type { Product } from '../../types/product';
import { formatRupiah } from '../../utils/format';

export const WishlistPage: React.FC = () => {
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { refreshCart } = useCart();

  const loadWishlist = () => {
    setLoading(true);
    customerService
      .getWishlist()
      .then(setItems)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadWishlist();
  }, []);

  const handleRemove = async (productId: number) => {
    await customerService.removeFromWishlist(productId);
    loadWishlist();
  };

  const handleMoveToCart = async (productId: number) => {
    await customerService.moveWishlistToCart(productId);
    await refreshCart();
    loadWishlist();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-editorial text-2xl font-bold text-[#171717]">
        Wishlist Favorit ({items.length})
      </h1>

      {loading ? (
        <p className="text-sm text-[#777777]">Memuat wishlist...</p>
      ) : items.length === 0 ? (
        <div className="rounded-3xl border border-[#E8DFD3] bg-[#F8F5F0] py-14 text-center">
          <Heart className="mx-auto h-10 w-10 text-[#777777]" />
          <p className="mt-3 text-sm font-semibold text-[#171717]">Wishlist masih kosong</p>
          <Link
            to="/shop"
            className="mt-4 inline-block rounded-full bg-[#171717] px-5 py-2 text-xs font-semibold text-[#FFFFFF]"
          >
            Jelajahi Produk
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <div
              key={p.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF]"
            >
              <Link to={`/product/${p.id}`} className="aspect-[4/3] overflow-hidden bg-[#F8F5F0]">
                <img src={p.image_url || ''} alt={p.name} className="h-full w-full object-cover" />
              </Link>
              <div className="flex flex-1 flex-col p-4">
                <Link to={`/product/${p.id}`} className="text-sm font-semibold text-[#171717]">
                  {p.name}
                </Link>
                <p className="mt-1 text-sm font-bold text-[#171717]">
                  {formatRupiah(p.discount_price || p.price)}
                </p>
                <p className="mt-1 text-xs text-[#777777]">
                  Stok: {p.stock > 0 ? `${p.stock} tersedia` : 'Habis'}
                </p>

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    disabled={p.stock <= 0}
                    onClick={() => handleMoveToCart(p.id)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#171717] py-2 text-xs font-semibold text-[#FFFFFF] disabled:opacity-40"
                  >
                    <ShoppingCart className="h-3.5 w-3.5" />
                    Ke Keranjang
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(p.id)}
                    className="rounded-full border border-[#E8DFD3] p-2 text-[#777777] hover:text-red-600"
                    title="Hapus"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
