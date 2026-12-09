import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Heart, Minus, Plus, Ruler, ShoppingBag, Star, Zap } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useCart } from '../context/CartContext';
import { useAuth } from '../hooks/useAuth';
import { customerService } from '../services/customerService';
import { productService } from '../services/productService';
import type { Product } from '../types/product';
import { formatDate, formatRupiah } from '../utils/format';

export const ProductDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [activeImage, setActiveImage] = useState('');
  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedColor, setSelectedColor] = useState('Hitam');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    productService
      .getProductById(id)
      .then((data) => {
        setProduct(data);
        setActiveImage(data.images?.[0]?.image_url || data.image_url || '');
        if (data.variants && data.variants.length > 0) {
          setSelectedSize(data.variants[0].size);
          setSelectedColor(data.variants[0].color);
        }

        // Save to Recently Viewed in localStorage
        const stored: Product[] = JSON.parse(
          localStorage.getItem('fashora_recent') || '[]'
        );
        const filtered = stored.filter((p) => p.id !== data.id);
        localStorage.setItem('fashora_recent', JSON.stringify([data, ...filtered].slice(0, 4)));
      })
      .finally(() => setLoading(false));
  }, [id]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 text-center text-sm text-[#777777]">
        Memuat detail produk...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 text-center">
        <p className="text-lg font-semibold">Produk tidak ditemukan</p>
        <Link to="/shop" className="mt-4 inline-block text-sm underline">
          Kembali ke Toko
        </Link>
      </div>
    );
  }

  const finalPrice = product.discount_price || product.price;
  const hasDiscount =
    product.discount_price !== null &&
    Number(product.discount_price) < Number(product.price);

  const uniqueSizes = Array.from(
    new Set(product.variants?.map((v) => v.size) || ['S', 'M', 'L', 'XL'])
  );
  const uniqueColors = Array.from(
    new Set(product.variants?.map((v) => v.color) || ['Hitam', 'Putih', 'Beige'])
  );

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    const matchedVariant = product.variants?.find(
      (v) => v.size === selectedSize && v.color === selectedColor
    );
    await addToCart({
      product_id: product.id,
      variant_id: matchedVariant?.id || null,
      size: selectedSize,
      color: selectedColor,
      quantity,
    });
    showToast('Produk berhasil ditambahkan ke keranjang');
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    const matchedVariant = product.variants?.find(
      (v) => v.size === selectedSize && v.color === selectedColor
    );
    navigate('/customer/checkout', {
      state: {
        directItem: {
          product_id: product.id,
          variant_id: matchedVariant?.id || null,
          product_name: product.name,
          image_url: activeImage,
          price: finalPrice,
          size: selectedSize,
          color: selectedColor,
          quantity,
        },
      },
    });
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    await customerService.addToWishlist(product.id);
    showToast('Disimpan ke Wishlist');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-full bg-[#171717] px-5 py-3 text-sm font-medium text-[#FFFFFF] shadow-xl">
          {toast}
        </div>
      )}

      <div className="mb-6 flex items-center gap-2 text-xs text-[#777777]">
        <Link to="/" className="hover:text-[#171717]">Beranda</Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-[#171717]">Shop</Link>
        <span>/</span>
        <span className="text-[#171717]">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        {/* Gallery */}
        <div className="space-y-4">
          <div className="aspect-[4/5] overflow-hidden rounded-3xl border border-[#E8DFD3] bg-[#F8F5F0]">
            <img
              src={activeImage || product.image_url || ''}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>
          {(product.images?.length || 0) > 1 && (
            <div className="flex gap-3 overflow-x-auto">
              {product.images!.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImage(img.image_url)}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 ${
                    activeImage === img.image_url ? 'border-[#171717]' : 'border-[#E8DFD3]'
                  }`}
                >
                  <img src={img.image_url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info & Selector */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#777777]">
              {product.brand_name || 'Fashora Studio'} &bull; {product.category_name}
            </span>
            <button
              type="button"
              onClick={handleWishlist}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E8DFD3] px-3 py-1.5 text-xs font-medium text-[#171717] hover:bg-[#F8F5F0]"
            >
              <Heart className="h-3.5 w-3.5" />
              Wishlist
            </button>
          </div>

          <h1 className="font-editorial mt-3 text-3xl font-bold text-[#171717] sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex items-center gap-4 text-sm">
            <span className="flex items-center gap-1 font-semibold text-[#171717]">
              <Star className="h-4 w-4 fill-[#171717]" />
              {Number(product.rating_avg || 5).toFixed(1)}
            </span>
            <span className="text-[#777777]">({product.review_count || 0} Ulasan)</span>
            <span className="text-[#777777]">&bull;</span>
            <span className="text-[#777777]">{product.sold_count || 0} Terjual</span>
          </div>

          <div className="mt-6 flex items-baseline gap-3 border-y border-[#E8DFD3] py-4">
            <span className="text-3xl font-bold text-[#171717]">
              {formatRupiah(finalPrice)}
            </span>
            {hasDiscount && (
              <span className="text-lg text-[#777777] line-through">
                {formatRupiah(product.price)}
              </span>
            )}
          </div>

          <p className="mt-5 text-sm leading-relaxed text-[#777777]">
            {product.description || 'Produk fashion premium dari FASHORA.'}
          </p>

          {/* Size */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
                Pilih Ukuran: <span className="text-[#777777]">{selectedSize}</span>
              </span>
              <button
                type="button"
                onClick={() => setShowSizeGuide(true)}
                className="flex items-center gap-1 text-xs font-medium text-[#171717] underline"
              >
                <Ruler className="h-3.5 w-3.5" />
                Size Guide
              </button>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {uniqueSizes.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSelectedSize(sz)}
                  className={`rounded-xl border px-4 py-2 text-sm font-medium transition ${
                    selectedSize === sz
                      ? 'border-[#171717] bg-[#171717] text-[#FFFFFF]'
                      : 'border-[#E8DFD3] bg-[#FFFFFF] text-[#171717] hover:bg-[#F8F5F0]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {/* Color */}
          <div className="mt-5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
              Pilih Warna: <span className="text-[#777777]">{selectedColor}</span>
            </span>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {uniqueColors.map((cl) => (
                <button
                  key={cl}
                  type="button"
                  onClick={() => setSelectedColor(cl)}
                  className={`rounded-xl border px-4 py-2 text-sm font-medium transition ${
                    selectedColor === cl
                      ? 'border-[#171717] bg-[#E8DFD3] text-[#171717]'
                      : 'border-[#E8DFD3] bg-[#FFFFFF] text-[#171717] hover:bg-[#F8F5F0]'
                  }`}
                >
                  {cl}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity & Stock */}
          <div className="mt-6 flex items-center gap-5">
            <div className="inline-flex items-center rounded-full border border-[#E8DFD3]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-2.5 text-[#171717] hover:bg-[#F8F5F0] rounded-l-full"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                className="p-2.5 text-[#171717] hover:bg-[#F8F5F0] rounded-r-full"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <span className="text-sm text-[#777777]">
              Stok tersedia: <strong className="text-[#171717]">{product.stock}</strong>
            </span>
          </div>

          {/* CTA Buttons */}
          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={handleAddToCart}
              className="flex items-center justify-center gap-2 rounded-full border border-[#171717] bg-[#FFFFFF] py-3.5 text-sm font-semibold text-[#171717] transition hover:bg-[#F8F5F0] disabled:opacity-40"
            >
              <ShoppingBag className="h-4 w-4" />
              Tambah ke Keranjang
            </button>
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={handleBuyNow}
              className="flex items-center justify-center gap-2 rounded-full bg-[#171717] py-3.5 text-sm font-semibold text-[#FFFFFF] transition hover:bg-[#333333] disabled:opacity-40"
            >
              <Zap className="h-4 w-4" />
              Beli Sekarang
            </button>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-16 border-t border-[#E8DFD3] pt-12">
        <h2 className="font-editorial text-2xl font-bold text-[#171717]">
          Ulasan Pelanggan ({product.reviews?.length || 0})
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {(product.reviews || []).length === 0 ? (
            <p className="text-sm text-[#777777]">Belum ada ulasan untuk produk ini.</p>
          ) : (
            product.reviews!.map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl border border-[#E8DFD3] bg-[#F8F5F0] p-5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-[#171717]">{rev.user_name}</p>
                  <span className="text-xs text-[#777777]">{formatDate(rev.created_at)}</span>
                </div>
                <div className="mt-1 flex items-center gap-1">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-[#171717] text-[#171717]" />
                  ))}
                </div>
                <p className="mt-2 text-sm text-[#171717]">{rev.comment}</p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Related Products */}
      {(product.related?.length || 0) > 0 && (
        <section className="mt-16 border-t border-[#E8DFD3] pt-12">
          <h2 className="font-editorial mb-6 text-2xl font-bold text-[#171717]">
            Produk Serupa
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {product.related!.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Size Guide Modal */}
      {showSizeGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-[#FFFFFF] p-6">
            <h3 className="font-editorial text-xl font-bold text-[#171717]">
              Panduan Ukuran (Size Guide)
            </h3>
            <table className="mt-4 w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E8DFD3] text-xs uppercase text-[#777777]">
                  <th className="py-2">Size</th>
                  <th className="py-2">Lebar Dada</th>
                  <th className="py-2">Panjang</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8DFD3]">
                <tr><td className="py-2 font-medium">S</td><td>50 cm</td><td>68 cm</td></tr>
                <tr><td className="py-2 font-medium">M</td><td>53 cm</td><td>71 cm</td></tr>
                <tr><td className="py-2 font-medium">L</td><td>56 cm</td><td>74 cm</td></tr>
                <tr><td className="py-2 font-medium">XL</td><td>59 cm</td><td>77 cm</td></tr>
              </tbody>
            </table>
            <button
              type="button"
              onClick={() => setShowSizeGuide(false)}
              className="mt-6 w-full rounded-full bg-[#171717] py-2.5 text-sm font-semibold text-[#FFFFFF]"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
