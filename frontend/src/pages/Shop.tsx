import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal } from 'lucide-react';
import { Pagination } from '../components/Pagination';
import { ProductCard } from '../components/ProductCard';
import { SearchBar } from '../components/SearchBar';
import { useCart } from '../context/CartContext';
import { useAuth } from '../hooks/useAuth';
import { customerService } from '../services/customerService';
import { productService } from '../services/productService';
import type { Brand, Category, Product } from '../types/product';

export const Shop: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [meta, setMeta] = useState({ page: 1, limit: 12, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [brand, setBrand] = useState(searchParams.get('brand') || 'all');
  const [size, setSize] = useState(searchParams.get('size') || 'all');
  const [color, setColor] = useState(searchParams.get('color') || 'all');
  const [gender, setGender] = useState(searchParams.get('gender') || 'all');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  const isFlashSale = searchParams.get('is_flash_sale') === 'true' || searchParams.get('flash_sale') === 'true';
  const isNewArrival = searchParams.get('is_new_arrival') === 'true';

  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([productService.getCategories(), productService.getBrands()]).then(
      ([cats, brs]) => {
        setCategories(cats);
        setBrands(brs);
      }
    );
  }, []);

  useEffect(() => {
    setCategory(searchParams.get('category') || 'all');
    setSearch(searchParams.get('search') || '');
    setSort(searchParams.get('sort') || 'newest');
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    productService
      .getProducts({
        search: search || undefined,
        category: category !== 'all' ? category : undefined,
        brand: brand !== 'all' ? brand : undefined,
        size: size !== 'all' ? size : undefined,
        color: color !== 'all' ? color : undefined,
        gender: gender !== 'all' ? gender : undefined,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
        sort,
        is_flash_sale: isFlashSale ? 'true' : undefined,
        is_new_arrival: isNewArrival ? 'true' : undefined,
        page,
        limit: 12,
      })
      .then((res) => {
        setProducts(res.data);
        setMeta(res.meta);
      })
      .finally(() => setLoading(false));
  }, [search, category, brand, size, color, gender, minPrice, maxPrice, sort, isFlashSale, isNewArrival, page]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const resetFilters = () => {
    setSearch('');
    setCategory('all');
    setBrand('all');
    setSize('all');
    setColor('all');
    setGender('all');
    setMinPrice('');
    setMaxPrice('');
    setSort('newest');
    setPage(1);
    setSearchParams({});
  };

  const handleQuickAdd = async (product: Product) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      await addToCart({ product_id: product.id, size: 'M', color: 'Hitam', quantity: 1 });
      showToast(`${product.name} ditambahkan ke keranjang`);
    } catch {
      showToast('Gagal menambahkan ke keranjang');
    }
  };

  const handleWishlist = async (productId: number) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    await customerService.addToWishlist(productId);
    showToast('Ditambahkan ke Wishlist');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-full bg-[#171717] px-5 py-3 text-sm font-medium text-[#FFFFFF] shadow-xl">
          {toast}
        </div>
      )}

      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#E8DFD3] pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#777777]">
            Katalog FASHORA
          </p>
          <h1 className="font-editorial mt-1 text-3xl font-bold text-[#171717]">
            {isFlashSale ? 'Flash Sale Produk' : isNewArrival ? 'New Arrival' : 'Semua Produk Fashion'}
          </h1>
        </div>

        <div className="flex w-full flex-col gap-3 sm:flex-row md:w-auto">
          <div className="w-full sm:w-72">
            <SearchBar
              value={search}
              onChange={(val) => {
                setSearch(val);
                setPage(1);
              }}
            />
          </div>
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="rounded-full border border-[#E8DFD3] bg-[#FFFFFF] px-4 py-2.5 text-sm text-[#171717] outline-none"
          >
            <option value="newest">Urutkan: Terbaru</option>
            <option value="bestselling">Urutkan: Terlaris</option>
            <option value="cheapest">Harga: Termurah</option>
            <option value="expensive">Harga: Termahal</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
        {/* Filter Sidebar */}
        <aside className="space-y-6 rounded-2xl border border-[#E8DFD3] bg-[#F8F5F0] p-5 lg:self-start">
          <div className="flex items-center justify-between border-b border-[#E8DFD3] pb-3">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[#171717]">
              <SlidersHorizontal className="h-4 w-4" />
              Filter Produk
            </h2>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-medium text-[#777777] hover:text-[#171717]"
            >
              Reset
            </button>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-[#777777]">
              Kategori
            </label>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="mt-2 w-full rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3 py-2 text-sm"
            >
              <option value="all">Semua Kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-[#777777]">
              Merek / Brand
            </label>
            <select
              value={brand}
              onChange={(e) => {
                setBrand(e.target.value);
                setPage(1);
              }}
              className="mt-2 w-full rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3 py-2 text-sm"
            >
              <option value="all">Semua Merek</option>
              {brands.map((b) => (
                <option key={b.id} value={b.slug}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-[#777777]">
              Gender / Koleksi
            </label>
            <select
              value={gender}
              onChange={(e) => {
                setGender(e.target.value);
                setPage(1);
              }}
              className="mt-2 w-full rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3 py-2 text-sm"
            >
              <option value="all">Semua</option>
              <option value="Pria">Fashion Pria</option>
              <option value="Wanita">Fashion Wanita</option>
              <option value="Unisex">Unisex</option>
              <option value="Anak">Fashion Anak</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[#777777]">
                Ukuran
              </label>
              <select
                value={size}
                onChange={(e) => {
                  setSize(e.target.value);
                  setPage(1);
                }}
                className="mt-2 w-full rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3 py-2 text-sm"
              >
                <option value="all">Semua</option>
                {['S', 'M', 'L', 'XL', '30', '32', '40', '42', 'All Size'].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[#777777]">
                Warna
              </label>
              <select
                value={color}
                onChange={(e) => {
                  setColor(e.target.value);
                  setPage(1);
                }}
                className="mt-2 w-full rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3 py-2 text-sm"
              >
                <option value="all">Semua</option>
                {['Hitam', 'Putih', 'Beige', 'Cream', 'Abu-abu', 'Olive', 'Cokelat'].map((cl) => (
                  <option key={cl} value={cl}>
                    {cl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-[#777777]">
              Rentang Harga (Rp)
            </label>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3 py-2 text-sm"
              />
              <input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3 py-2 text-sm"
              />
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-3">
          <p className="mb-4 text-xs text-[#777777]">
            Menampilkan {products.length} dari {meta.total} produk
          </p>

          {loading ? (
            <div className="py-20 text-center text-sm text-[#777777]">Memuat produk...</div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-[#E8DFD3] bg-[#F8F5F0] py-16 text-center">
              <p className="text-base font-semibold text-[#171717]">
                Produk tidak ditemukan
              </p>
              <p className="mt-1 text-sm text-[#777777]">
                Coba ubah filter atau kata kunci pencarian Anda.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 rounded-full bg-[#171717] px-5 py-2 text-xs font-semibold text-[#FFFFFF]"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickAdd={handleQuickAdd}
                  onAddToWishlist={handleWishlist}
                />
              ))}
            </div>
          )}

          <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
        </div>
      </div>
    </div>
  );
};
