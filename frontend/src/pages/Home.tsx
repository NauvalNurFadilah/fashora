import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Clock, ShieldCheck, Sparkles, Tag, Truck } from 'lucide-react';
import { CategoryCard } from '../components/CategoryCard';
import { ProductCard } from '../components/ProductCard';
import { useCart } from '../context/CartContext';
import { useAuth } from '../hooks/useAuth';
import { customerService } from '../services/customerService';
import { productService } from '../services/productService';
import type { HomeContentResponse } from '../services/productService';
import type { Product } from '../types/product';
import { formatRupiah } from '../utils/format';

export const Home: React.FC = () => {
  const [content, setContent] = useState<HomeContentResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const [countdown, setCountdown] = useState({ hours: 11, minutes: 45, seconds: 30 });
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    productService
      .getHomeContent()
      .then(setContent)
      .catch((err) => console.error('Failed loading home content:', err))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 12, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const handleWishlist = async (productId: number) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      await customerService.addToWishlist(productId);
      showToast('Produk disimpan ke Wishlist');
    } catch {
      showToast('Gagal menyimpan wishlist');
    }
  };

  const handleQuickAdd = async (product: Product) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      await addToCart({
        product_id: product.id,
        size: 'M',
        color: 'Hitam',
        quantity: 1,
      });
      showToast(`${product.name} ditambahkan ke keranjang`);
    } catch {
      showToast('Gagal menambahkan ke keranjang');
    }
  };

  const heroBanner = content?.banners.find((b) => b.position === 'hero');
  const promoBanner = content?.banners.find((b) => b.position === 'promo');

  return (
    <div className="bg-[#FFFFFF]">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-full bg-[#171717] px-5 py-3 text-sm font-medium text-[#FFFFFF] shadow-xl">
          {toast}
        </div>
      )}

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#F8F5F0]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-20">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#E8DFD3] bg-[#FFFFFF] px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[#171717]">
              <Sparkles className="h-3.5 w-3.5" />
              Koleksi Musim Terbaru
            </span>
            <h1 className="font-editorial text-4xl font-bold leading-tight text-[#171717] sm:text-5xl lg:text-6xl">
              {heroBanner?.title || 'Modern Minimalist Fashion Essentials'}
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#777777]">
              {heroBanner?.subtitle ||
                'Temukan kurasi baju, celana, sepatu, topi, jaket, dan aksesoris elegan dengan kualitas bahan terbaik untuk gaya harian pria & wanita.'}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to={heroBanner?.cta_link || '/shop'}
                className="inline-flex items-center gap-2 rounded-full bg-[#171717] px-7 py-3.5 text-sm font-semibold text-[#FFFFFF] transition hover:bg-[#333333]"
              >
                {heroBanner?.cta_text || 'Belanja Sekarang'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/shop?is_flash_sale=true"
                className="inline-flex items-center gap-2 rounded-full border border-[#171717] px-7 py-3.5 text-sm font-semibold text-[#171717] transition hover:bg-[#171717] hover:text-[#FFFFFF]"
              >
                Flash Sale
              </Link>
            </div>
          </div>

          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-[#E8DFD3] bg-[#E8DFD3] lg:aspect-[5/4]">
            <img
              src={
                heroBanner?.image_url ||
                'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80'
              }
              alt="FASHORA Hervan"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Value Props */}
      <section className="border-y border-[#E8DFD3] bg-[#FFFFFF]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-8 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl bg-[#F8F5F0] p-3 text-[#171717]">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#171717]">Gratis Ongkir Nasional</h3>
              <p className="text-xs text-[#777777]">Untuk pesanan di atas Rp500.000</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="rounded-2xl bg-[#F8F5F0] p-3 text-[#171717]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#171717]">Pembayaran Aman Midtrans</h3>
              <p className="text-xs text-[#777777]">QRIS, Virtual Account, E-Wallet &amp; Kartu</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="rounded-2xl bg-[#F8F5F0] p-3 text-[#171717]">
              <Tag className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#171717]">Voucher Hemat Setiap Hari</h3>
              <p className="text-xs text-[#777777]">Gunakan kode FASHORA10 di checkout</p>
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="mx-auto max-w-7xl px-4 py-20 text-center text-sm text-[#777777]">
          Memuat koleksi FASHORA...
        </div>
      ) : (
        <>
          {/* Shop by Category */}
          <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#777777]">
                  Kurasi Pilihan
                </p>
                <h2 className="font-editorial mt-1 text-3xl font-bold text-[#171717]">
                  Belanja Berdasarkan Kategori
                </h2>
              </div>
              <Link
                to="/shop"
                className="text-sm font-semibold text-[#171717] hover:underline"
              >
                Lihat Semua &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {(content?.categories || []).slice(0, 5).map((cat) => (
                <CategoryCard key={cat.id} category={cat} />
              ))}
            </div>
          </section>

          {/* Flash Sale */}
          {(content?.flash_sale?.length || 0) > 0 && (
            <section className="bg-[#F8F5F0] py-14">
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="flex flex-wrap items-center gap-4">
                    <h2 className="font-editorial text-3xl font-bold text-[#171717]">
                      Flash Sale Hari Ini
                    </h2>
                    <div className="inline-flex items-center gap-2 rounded-full bg-[#171717] px-4 py-1.5 text-xs font-semibold text-[#FFFFFF]">
                      <Clock className="h-3.5 w-3.5 text-[#E8DFD3]" />
                      <span>
                        Berakhir dalam {String(countdown.hours).padStart(2, '0')}:
                        {String(countdown.minutes).padStart(2, '0')}:
                        {String(countdown.seconds).padStart(2, '0')}
                      </span>
                    </div>
                  </div>
                  <Link
                    to="/shop?is_flash_sale=true"
                    className="text-sm font-semibold text-[#171717] hover:underline"
                  >
                    Semua Flash Sale &rarr;
                  </Link>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {content!.flash_sale.slice(0, 4).map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onAddToWishlist={handleWishlist}
                      onQuickAdd={handleQuickAdd}
                    />
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* New Arrival */}
          {(content?.new_arrivals?.length || 0) > 0 && (
            <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
              <div className="mb-8 flex items-end justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#777777]">
                    Rilis Terbaru
                  </p>
                  <h2 className="font-editorial mt-1 text-3xl font-bold text-[#171717]">
                    New Arrival
                  </h2>
                </div>
                <Link
                  to="/shop?is_new_arrival=true"
                  className="text-sm font-semibold text-[#171717] hover:underline"
                >
                  Lihat Semua &rarr;
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {content!.new_arrivals.slice(0, 4).map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToWishlist={handleWishlist}
                    onQuickAdd={handleQuickAdd}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Promo Vouchers & Editorial Banner */}
          <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-6 rounded-3xl border border-[#E8DFD3] bg-[#171717] p-8 text-[#FFFFFF] lg:grid-cols-3 lg:items-center">
              <div className="lg:col-span-2">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#E8DFD3]">
                  Promo &amp; Voucher Eksklusif
                </p>
                <h2 className="font-editorial mt-2 text-3xl font-bold">
                  {promoBanner?.title || 'Hemat Lebih Banyak Saat Checkout'}
                </h2>
                <p className="mt-2 text-sm text-[#E8DFD3]/80">
                  {promoBanner?.subtitle ||
                    'Klaim kode voucher aktif di bawah ini untuk potongan harga langsung maupun gratis ongkir.'}
                </p>
                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {(content?.vouchers || []).map((v) => (
                    <div
                      key={v.id}
                      className="rounded-2xl border border-[#E8DFD3]/25 bg-[#FFFFFF]/10 p-3.5"
                    >
                      <p className="font-mono text-sm font-bold text-[#E8DFD3]">{v.code}</p>
                      <p className="mt-1 text-xs text-[#FFFFFF]/90">{v.title}</p>
                      <p className="mt-1 text-[11px] text-[#E8DFD3]/70">
                        Min. {formatRupiah(v.min_purchase)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex justify-start lg:justify-end">
                <Link
                  to="/shop"
                  className="rounded-full bg-[#E8DFD3] px-7 py-3.5 text-sm font-semibold text-[#171717] transition hover:bg-[#FFFFFF]"
                >
                  Pakai Voucher Sekarang
                </Link>
              </div>
            </div>
          </section>

          {/* Best Seller */}
          {(content?.best_sellers?.length || 0) > 0 && (
            <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
              <div className="mb-8 flex items-end justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#777777]">
                    Paling Diminati
                  </p>
                  <h2 className="font-editorial mt-1 text-3xl font-bold text-[#171717]">
                    Best Seller &amp; Rekomendasi
                  </h2>
                </div>
                <Link
                  to="/shop?sort=bestselling"
                  className="text-sm font-semibold text-[#171717] hover:underline"
                >
                  Lihat Terlaris &rarr;
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {content!.best_sellers.slice(0, 8).map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToWishlist={handleWishlist}
                    onQuickAdd={handleQuickAdd}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
};
