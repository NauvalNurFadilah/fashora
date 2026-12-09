import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { adminService } from '../../services/adminService';
import type { Voucher } from '../../types/product';
import { formatDate, formatRupiah } from '../../utils/format';

export const AdminVouchersPage: React.FC = () => {
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed' | 'free_shipping'>('percentage');
  const [discountValue, setDiscountValue] = useState('10');
  const [minPurchase, setMinPurchase] = useState('150000');
  const [endDate, setEndDate] = useState('2027-12-31T23:59');

  const load = () => {
    adminService.getVouchers().then(setVouchers);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminService.createVoucher({
      code,
      title,
      discount_type: discountType,
      discount_value: Number(discountValue),
      min_purchase: Number(minPurchase),
      start_date: new Date().toISOString().slice(0, 19).replace('T', ' '),
      end_date: endDate.replace('T', ' ') + ':00',
    });
    setCode('');
    setTitle('');
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-editorial text-2xl font-bold text-[#171717]">Manajemen Voucher</h1>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E8DFD3] bg-[#F8F5F0] p-5 sm:grid-cols-3"
      >
        <input
          type="text"
          required
          placeholder="Kode Voucher (mis. FASHORA20)"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          className="rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3 py-2 text-sm uppercase"
        />
        <input
          type="text"
          required
          placeholder="Judul Promo"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3 py-2 text-sm"
        />
        <select
          value={discountType}
          onChange={(e) =>
            setDiscountType(e.target.value as 'percentage' | 'fixed' | 'free_shipping')
          }
          className="rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3 py-2 text-sm"
        >
          <option value="percentage">Persentase (%)</option>
          <option value="fixed">Potongan Tetap (Rp)</option>
          <option value="free_shipping">Gratis Ongkir (Rp)</option>
        </select>
        <input
          type="number"
          required
          placeholder="Nilai Diskon"
          value={discountValue}
          onChange={(e) => setDiscountValue(e.target.value)}
          className="rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3 py-2 text-sm"
        />
        <input
          type="number"
          required
          placeholder="Minimal Belanja"
          value={minPurchase}
          onChange={(e) => setMinPurchase(e.target.value)}
          className="rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3 py-2 text-sm"
        />
        <input
          type="datetime-local"
          required
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-full bg-[#171717] px-5 py-2 text-xs font-semibold text-[#FFFFFF] sm:col-span-3 sm:w-fit"
        >
          Tambah Voucher
        </button>
      </form>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {vouchers.map((v) => (
          <div
            key={v.id}
            className="flex items-center justify-between rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF] p-4"
          >
            <div>
              <p className="font-mono text-sm font-bold text-[#171717]">{v.code}</p>
              <p className="text-xs font-medium text-[#171717]">{v.title}</p>
              <p className="mt-1 text-[11px] text-[#777777]">
                Min. {formatRupiah(v.min_purchase)} &bull; Berlaku s/d {formatDate(v.end_date)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => adminService.deleteVoucher(v.id).then(load)}
              className="rounded-lg border border-red-200 p-2 text-red-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
