import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';
import { productService } from '../../services/productService';
import type { Product } from '../../types/product';
import { formatDateTime } from '../../utils/format';

interface InventoryLog {
  id: number;
  product_name: string;
  admin_name: string | null;
  change_amount: number;
  stock_before: number;
  stock_after: number;
  reason: string;
  created_at: string;
}

export const AdminInventoryPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [logs, setLogs] = useState<InventoryLog[]>([]);
  const [productId, setProductId] = useState('');
  const [changeAmount, setChangeAmount] = useState('10');
  const [reason, setReason] = useState('Restok gudang');

  const load = async () => {
    const [pRes, lRes] = await Promise.all([
      productService.getProducts({ limit: 50 }),
      adminService.getInventoryLogs(),
    ]);
    setProducts(pRes.data);
    setLogs(lRes);
    if (!productId && pRes.data[0]) setProductId(String(pRes.data[0].id));
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId) return;
    await adminService.adjustInventory({
      product_id: Number(productId),
      change_amount: Number(changeAmount),
      reason,
    });
    await load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-editorial text-2xl font-bold text-[#171717]">Inventori &amp; Stok</h1>

      <form
        onSubmit={handleAdjust}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E8DFD3] bg-[#F8F5F0] p-5 sm:grid-cols-4"
      >
        <select
          value={productId}
          onChange={(e) => setProductId(e.target.value)}
          className="rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3 py-2 text-sm"
        >
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} (Stok: {p.stock})
            </option>
          ))}
        </select>
        <input
          type="number"
          required
          placeholder="Perubahan (+/-)"
          value={changeAmount}
          onChange={(e) => setChangeAmount(e.target.value)}
          className="rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3 py-2 text-sm"
        />
        <input
          type="text"
          required
          placeholder="Alasan perubahan"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-full bg-[#171717] px-5 py-2 text-xs font-semibold text-[#FFFFFF]"
        >
          Update Stok
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF]">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F8F5F0] uppercase text-[#777777]">
            <tr>
              <th className="px-4 py-3">Waktu</th>
              <th className="px-4 py-3">Produk</th>
              <th className="px-4 py-3">Perubahan</th>
              <th className="px-4 py-3">Sebelum &rarr; Sesudah</th>
              <th className="px-4 py-3">Keterangan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8DFD3]">
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="px-4 py-3 text-[#777777]">{formatDateTime(l.created_at)}</td>
                <td className="px-4 py-3 font-semibold text-[#171717]">{l.product_name}</td>
                <td
                  className={`px-4 py-3 font-bold ${
                    l.change_amount >= 0 ? 'text-emerald-700' : 'text-red-600'
                  }`}
                >
                  {l.change_amount >= 0 ? `+${l.change_amount}` : l.change_amount}
                </td>
                <td className="px-4 py-3">
                  {l.stock_before} &rarr; <strong>{l.stock_after}</strong>
                </td>
                <td className="px-4 py-3 text-[#777777]">{l.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
