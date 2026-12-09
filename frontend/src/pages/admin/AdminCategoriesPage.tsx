import React, { useEffect, useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { productService } from '../../services/productService';
import type { Category } from '../../types/product';

export const AdminCategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);

  const load = () => {
    productService.getCategories().then(setCategories);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      await adminService.updateCategory(editingId, { name, description, image_url: imageUrl });
    } else {
      await adminService.createCategory({ name, description, image_url: imageUrl });
    }
    setName('');
    setDescription('');
    setImageUrl('');
    setEditingId(null);
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-editorial text-2xl font-bold text-[#171717]">Manajemen Kategori</h1>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E8DFD3] bg-[#F8F5F0] p-5 sm:grid-cols-4"
      >
        <input
          type="text"
          required
          placeholder="Nama Kategori"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3.5 py-2 text-sm"
        />
        <input
          type="text"
          placeholder="Deskripsi Singkat"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3.5 py-2 text-sm"
        />
        <input
          type="text"
          placeholder="URL Gambar (Opsional)"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          className="rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3.5 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-full bg-[#171717] px-5 py-2 text-xs font-semibold text-[#FFFFFF]"
        >
          {editingId ? 'Simpan Perubahan' : 'Tambah Kategori'}
        </button>
      </form>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <div
            key={c.id}
            className="flex items-center justify-between rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF] p-4"
          >
            <div>
              <p className="text-sm font-bold text-[#171717]">{c.name}</p>
              <p className="text-xs text-[#777777]">{c.product_count ?? 0} produk</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingId(c.id);
                  setName(c.name);
                  setDescription(c.description || '');
                  setImageUrl(c.image_url || '');
                }}
                className="rounded-lg border border-[#E8DFD3] p-1.5"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => adminService.deleteCategory(c.id).then(load)}
                className="rounded-lg border border-red-200 p-1.5 text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
