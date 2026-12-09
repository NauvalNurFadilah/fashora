import React, { useEffect, useState } from 'react';
import { Check, MapPin, Plus, Trash2 } from 'lucide-react';
import { customerService } from '../../services/customerService';
import type { UserAddress } from '../../types/user';

const EMPTY_FORM = {
  label: 'Rumah' as 'Rumah' | 'Kantor' | 'Lainnya',
  recipient_name: '',
  phone: '',
  address_line: '',
  city: '',
  province: '',
  postal_code: '',
  is_primary: false,
};

export const AddressBookPage: React.FC = () => {
  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);

  const load = () => {
    customerService.getAddresses().then(setAddresses);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      await customerService.updateAddress(editingId, form);
    } else {
      await customerService.createAddress(form);
    }
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowForm(false);
    load();
  };

  const handleEdit = (a: UserAddress) => {
    setForm({
      label: a.label,
      recipient_name: a.recipient_name,
      phone: a.phone,
      address_line: a.address_line,
      city: a.city,
      province: a.province,
      postal_code: a.postal_code,
      is_primary: Boolean(a.is_primary),
    });
    setEditingId(a.id);
    setShowForm(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-editorial text-2xl font-bold text-[#171717]">Buku Alamat</h1>
        <button
          type="button"
          onClick={() => {
            setForm(EMPTY_FORM);
            setEditingId(null);
            setShowForm(!showForm);
          }}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#171717] px-4 py-2 text-xs font-semibold text-[#FFFFFF]"
        >
          <Plus className="h-4 w-4" />
          Tambah Alamat
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#E8DFD3] bg-[#F8F5F0] p-5 space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <select
              value={form.label}
              onChange={(e) =>
                setForm({ ...form, label: e.target.value as 'Rumah' | 'Kantor' | 'Lainnya' })
              }
              className="rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3 py-2 text-sm"
            >
              <option value="Rumah">Rumah</option>
              <option value="Kantor">Kantor</option>
              <option value="Lainnya">Lainnya</option>
            </select>
            <input
              type="text"
              required
              placeholder="Nama Penerima"
              value={form.recipient_name}
              onChange={(e) => setForm({ ...form, recipient_name: e.target.value })}
              className="rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3 py-2 text-sm"
            />
            <input
              type="tel"
              required
              placeholder="Nomor Telepon"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3 py-2 text-sm"
            />
          </div>
          <textarea
            required
            rows={2}
            placeholder="Alamat lengkap (Jalan, RT/RW, Kecamatan)"
            value={form.address_line}
            onChange={(e) => setForm({ ...form, address_line: e.target.value })}
            className="w-full rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <input
              type="text"
              required
              placeholder="Kota / Kabupaten"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Provinsi"
              value={form.province}
              onChange={(e) => setForm({ ...form, province: e.target.value })}
              className="rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Kode Pos"
              value={form.postal_code}
              onChange={(e) => setForm({ ...form, postal_code: e.target.value })}
              className="rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3 py-2 text-sm"
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-[#171717]">
            <input
              type="checkbox"
              checked={form.is_primary}
              onChange={(e) => setForm({ ...form, is_primary: e.target.checked })}
            />
            Jadikan alamat utama
          </label>
          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-full bg-[#171717] px-5 py-2 text-xs font-semibold text-[#FFFFFF]"
            >
              {editingId ? 'Simpan Perubahan' : 'Simpan Alamat'}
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

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {addresses.map((a) => (
          <div
            key={a.id}
            className={`rounded-2xl border p-5 ${
              a.is_primary ? 'border-[#171717] bg-[#F8F5F0]' : 'border-[#E8DFD3] bg-[#FFFFFF]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#171717]">
                <MapPin className="h-3.5 w-3.5" />
                {a.label}
              </span>
              {a.is_primary && (
                <span className="rounded-full bg-[#171717] px-2.5 py-0.5 text-[10px] font-semibold text-[#FFFFFF]">
                  Alamat Utama
                </span>
              )}
            </div>
            <p className="mt-2 text-sm font-bold text-[#171717]">{a.recipient_name}</p>
            <p className="text-xs text-[#777777]">{a.phone}</p>
            <p className="mt-2 text-xs leading-relaxed text-[#171717]">
              {a.address_line}, {a.city}, {a.province} {a.postal_code}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleEdit(a)}
                className="rounded-full border border-[#E8DFD3] bg-[#FFFFFF] px-3 py-1 text-xs font-semibold"
              >
                Edit
              </button>
              {!a.is_primary && (
                <button
                  type="button"
                  onClick={() => customerService.setPrimaryAddress(a.id).then(load)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#E8DFD3] bg-[#FFFFFF] px-3 py-1 text-xs font-semibold"
                >
                  <Check className="h-3 w-3" />
                  Jadikan Utama
                </button>
              )}
              <button
                type="button"
                onClick={() => customerService.deleteAddress(a.id).then(load)}
                className="rounded-full border border-red-200 bg-[#FFFFFF] p-1.5 text-red-600"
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
