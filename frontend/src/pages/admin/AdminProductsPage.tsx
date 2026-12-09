import React, { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { customerService } from '../../services/customerService';
import { productService } from '../../services/productService';
import type { Brand, Category, Product } from '../../types/product';
import { formatRupiah } from '../../utils/format';

export const AdminProductsPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [discountPrice, setDiscountPrice] = useState('');
  const [stock, setStock] = useState('20');
  const [imageUrl, setImageUrl] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [brandId, setBrandId] = useState('');
  const [genderTag, setGenderTag] = useState<'Pria' | 'Wanita' | 'Unisex' | 'Anak'>('Unisex');
  const [sizesText, setSizesText] = useState('S,M,L,XL');
  const [colorsText, setColorsText] = useState('Hitam,Putih,Beige');
  const [isNewArrival, setIsNewArrival] = useState(true);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isFlashSale, setIsFlashSale] = useState(false);

  const loadAll = async () => {
    const [pRes, cRes, bRes] = await Promise.all([
      productService.getProducts({ limit: 50, include_inactive: 'true' }),
      productService.getCategories(),
      productService.getBrands(),
    ]);
    setProducts(pRes.data);
    setCategories(cRes);
    setBrands(bRes);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setPrice('');
    setDiscountPrice('');
    setStock('20');
    setImageUrl('');
    setCategoryId(categories[0]?.id ? String(categories[0].id) : '');
    setBrandId(brands[0]?.id ? String(brands[0].id) : '');
    setGenderTag('Unisex');
    setSizesText('S,M,L,XL');
    setColorsText('Hitam,Putih,Beige');
    setIsNewArrival(true);
    setIsBestSeller(false);
    setIsFlashSale(false);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const uploaded = await customerService.uploadImage(file);
    setImageUrl(uploaded.relativeUrl);
  };

  const handleEdit = (p: Product) => {
    setEditingId(p.id);
    setName(p.name);
    setDescription(p.description || '');
    setPrice(String(p.price));
    setDiscountPrice(p.discount_price ? String(p.discount_price) : '');
    setStock(String(p.stock));
    setImageUrl(p.image_url || '');
    setCategoryId(p.category_id ? String(p.category_id) : '');
    setBrandId(p.brand_id ? String(p.brand_id) : '');
    setGenderTag(p.gender_tag || 'Unisex');
    const vSizes = Array.from(new Set((p.variants || []).map((v) => v.size)));
    const vColors = Array.from(new Set((p.variants || []).map((v) => v.color)));
    setSizesText(vSizes.length ? vSizes.join(',') : 'S,M,L,XL');
    setColorsText(vColors.length ? vColors.join(',') : 'Hitam,Putih');
    setIsNewArrival(Boolean(p.is_new_arrival));
    setIsBestSeller(Boolean(p.is_best_seller));
    setIsFlashSale(Boolean(p.is_flash_sale));
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const sizes = sizesText.split(',').map((s) => s.trim()).filter(Boolean);
    const colors = colorsText.split(',').map((c) => c.trim()).filter(Boolean);
    const variants: Array<{ size: string; color: string; stock: number }> = [];
    for (const s of sizes) {
      for (const c of colors) {
        variants.push({ size: s, color: c, stock: Math.max(1, Math.floor(Number(stock) / Math.max(1, sizes.length))) });
      }
    }

    const payload = {
      name,
      description,
      price: Number(price),
      discount_price: discountPrice ? Number(discountPrice) : null,
      stock: Number(stock),
      image_url: imageUrl || null,
      category_id: categoryId ? Number(categoryId) : null,
      brand_id: brandId ? Number(brandId) : null,
      gender_tag: genderTag,
      is_new_arrival: isNewArrival,
      is_best_seller: isBestSeller,
      is_flash_sale: isFlashSale,
      variants,
    };

    if (editingId) {
      await adminService.updateProduct(editingId, payload);
    } else {
      await adminService.createProduct(payload);
    }

    setShowForm(false);
    resetForm();
    await loadAll();
  };

  const handleDelete = async (id: number) => {
    await adminService.deleteProduct(id);
    await loadAll();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-editorial text-2xl font-bold text-[#171717]">
          Manajemen Produk ({products.length})
        </h1>
        <button
          type="button"
          onClick={() => {
            resetForm();
            setShowForm(!showForm);
          }}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#171717] px-4 py-2 text-xs font-semibold text-[#FFFFFF]"
        >
          <Plus className="h-4 w-4" />
          Tambah Produk
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#E8DFD3] bg-[#F8F5F0] p-6 space-y-4"
        >
          <h2 className="text-base font-bold text-[#171717]">
            {editingId ? 'Edit Produk' : 'Tambah Produk Baru'}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              type="text"
              required
              placeholder="Nama Produk"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3.5 py-2.5 text-sm"
            />
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="URL Foto Produk"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="flex-1 rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3.5 py-2.5 text-sm"
              />
              <label className="flex cursor-pointer items-center gap-1 rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3 text-xs font-semibold">
                <Upload className="h-3.5 w-3.5" />
                Upload
                <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
              </label>
            </div>
            <input
              type="number"
              required
              placeholder="Harga Normal (Rp)"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3.5 py-2.5 text-sm"
            />
            <input
              type="number"
              placeholder="Harga Diskon (Opsional)"
              value={discountPrice}
              onChange={(e) => setDiscountPrice(e.target.value)}
              className="rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3.5 py-2.5 text-sm"
            />
            <input
              type="number"
              required
              placeholder="Stok"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className="rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3.5 py-2.5 text-sm"
            />
            <select
              value={genderTag}
              onChange={(e) => setGenderTag(e.target.value as 'Pria' | 'Wanita' | 'Unisex' | 'Anak')}
              className="rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3.5 py-2.5 text-sm"
            >
              <option value="Unisex">Unisex</option>
              <option value="Pria">Pria</option>
              <option value="Wanita">Wanita</option>
              <option value="Anak">Anak</option>
            </select>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3.5 py-2.5 text-sm"
            >
              <option value="">Pilih Kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={brandId}
              onChange={(e) => setBrandId(e.target.value)}
              className="rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3.5 py-2.5 text-sm"
            >
              <option value="">Pilih Brand</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Ukuran (pisah koma: S,M,L,XL)"
              value={sizesText}
              onChange={(e) => setSizesText(e.target.value)}
              className="rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Warna (pisah koma: Hitam,Putih)"
              value={colorsText}
              onChange={(e) => setColorsText(e.target.value)}
              className="rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3.5 py-2.5 text-sm"
            />
          </div>
          <textarea
            rows={3}
            placeholder="Deskripsi produk..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3.5 py-2.5 text-sm"
          />
          <div className="flex flex-wrap gap-5 text-xs font-medium text-[#171717]">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={isNewArrival}
                onChange={(e) => setIsNewArrival(e.target.checked)}
              />
              New Arrival
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={isBestSeller}
                onChange={(e) => setIsBestSeller(e.target.checked)}
              />
              Best Seller
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={isFlashSale}
                onChange={(e) => setIsFlashSale(e.target.checked)}
              />
              Flash Sale
            </label>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-full bg-[#171717] px-6 py-2 text-xs font-semibold text-[#FFFFFF]"
            >
              {editingId ? 'Simpan Perubahan' : 'Tambah Produk'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-full border border-[#E8DFD3] bg-[#FFFFFF] px-5 py-2 text-xs font-semibold"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF]">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F8F5F0] text-xs uppercase text-[#777777]">
            <tr>
              <th className="px-4 py-3">Produk</th>
              <th className="px-4 py-3">Kategori</th>
              <th className="px-4 py-3">Harga</th>
              <th className="px-4 py-3">Stok</th>
              <th className="px-4 py-3">Terjual</th>
              <th className="px-4 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8DFD3]">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="flex items-center gap-3 px-4 py-3">
                  <img
                    src={p.image_url || ''}
                    alt=""
                    className="h-12 w-10 rounded-lg object-cover bg-[#F8F5F0]"
                  />
                  <div>
                    <p className="font-semibold text-[#171717]">{p.name}</p>
                    <p className="text-xs text-[#777777]">{p.brand_name || '-'}</p>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs">{p.category_name || '-'}</td>
                <td className="px-4 py-3 text-xs">
                  <p className="font-bold text-[#171717]">
                    {formatRupiah(p.discount_price || p.price)}
                  </p>
                  {p.discount_price && (
                    <p className="text-[#777777] line-through">{formatRupiah(p.price)}</p>
                  )}
                </td>
                <td className="px-4 py-3 text-xs font-semibold">{p.stock}</td>
                <td className="px-4 py-3 text-xs">{p.sold_count}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(p)}
                      className="rounded-lg border border-[#E8DFD3] p-1.5 hover:bg-[#F8F5F0]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id)}
                      className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
