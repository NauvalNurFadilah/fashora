import React, { useCallback, useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';
import type { Order } from '../../types/order';
import { formatDateTime, formatRupiah, ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from '../../utils/format';

export const AdminOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState('all');
  const [resiMap, setResiMap] = useState<Record<number, string>>({});

  const load = useCallback(() => {
    adminService.getAllOrders(filter).then((list) => {
      setOrders(list);
      const map: Record<number, string> = {};
      list.forEach((o) => {
        map[o.id] = o.tracking_number || '';
      });
      setResiMap(map);
    });
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpdate = async (orderId: number, status: string) => {
    await adminService.updateOrderStatus(orderId, {
      status,
      tracking_number: resiMap[orderId] || undefined,
    });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-editorial text-2xl font-bold text-[#171717]">Kelola Pesanan</h1>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-full border border-[#E8DFD3] px-4 py-2 text-xs font-semibold"
        >
          <option value="all">Semua Status</option>
          <option value="unpaid">Belum Dibayar</option>
          <option value="processing">Diproses</option>
          <option value="shipped">Dikirim</option>
          <option value="completed">Selesai</option>
          <option value="cancelled">Dibatalkan</option>
        </select>
      </div>

      <div className="space-y-4">
        {orders.map((ord) => (
          <div
            key={ord.id}
            className="rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF] p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8DFD3] pb-3">
              <div>
                <p className="text-sm font-bold text-[#171717]">
                  {ord.order_number} &bull; {ord.customer_name}
                </p>
                <p className="text-xs text-[#777777]">
                  {formatDateTime(ord.created_at)} &bull; {ord.courier} ({ord.shipping_service})
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-[#171717]">
                  {formatRupiah(ord.total_amount)}
                </span>
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                    ORDER_STATUS_COLORS[ord.status] || ''
                  }`}
                >
                  {ORDER_STATUS_LABELS[ord.status]}
                </span>
              </div>
            </div>

            <div className="text-xs text-[#777777]">
              <p>
                Alamat: <strong className="text-[#171717]">{ord.recipient_name}</strong> ({ord.recipient_phone}) - {ord.shipping_address}
              </p>
              <p className="mt-1">
                Item: {(ord.items || []).map((i) => `${i.product_name} (${i.size}/${i.color} x${i.quantity})`).join(', ')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2">
              <input
                type="text"
                placeholder="Nomor Resi Pengiriman"
                value={resiMap[ord.id] || ''}
                onChange={(e) => setResiMap({ ...resiMap, [ord.id]: e.target.value })}
                className="rounded-xl border border-[#E8DFD3] px-3 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={() => handleUpdate(ord.id, 'processing')}
                className="rounded-full border border-[#E8DFD3] px-3.5 py-1.5 text-xs font-semibold hover:bg-[#F8F5F0]"
              >
                Proses Pesanan
              </button>
              <button
                type="button"
                onClick={() => handleUpdate(ord.id, 'shipped')}
                className="rounded-full bg-[#171717] px-3.5 py-1.5 text-xs font-semibold text-[#FFFFFF]"
              >
                Kirim &amp; Simpan Resi
              </button>
              <button
                type="button"
                onClick={() => handleUpdate(ord.id, 'completed')}
                className="rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-800"
              >
                Selesai
              </button>
            </div>
          </div>
        ))}
        {orders.length === 0 && (
          <div className="rounded-2xl border border-[#E8DFD3] bg-[#F8F5F0] py-12 text-center text-sm text-[#777777]">
            Belum ada pesanan.
          </div>
        )}
      </div>
    </div>
  );
};
