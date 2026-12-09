import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PackageCheck, Truck } from 'lucide-react';
import { orderService } from '../../services/orderService';
import type { Order } from '../../types/order';
import { formatDateTime, formatRupiah, ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from '../../utils/format';

const TABS = [
  { key: 'all', label: 'Semua' },
  { key: 'unpaid', label: 'Belum Dibayar' },
  { key: 'processing', label: 'Diproses' },
  { key: 'shipped', label: 'Dikirim' },
  { key: 'completed', label: 'Selesai' },
  { key: 'cancelled', label: 'Dibatalkan' },
];

export const MyOrdersPage: React.FC = () => {
  const [status, setStatus] = useState('all');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(() => {
    setLoading(true);
    orderService
      .getMyOrders(status)
      .then(setOrders)
      .finally(() => setLoading(false));
  }, [status]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleConfirmReceived = async (id: number) => {
    await orderService.confirmOrderReceived(id);
    loadOrders();
  };

  const handleCancel = async (id: number) => {
    await orderService.cancelOrder(id);
    loadOrders();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-editorial text-2xl font-bold text-[#171717]">Pesanan Saya</h1>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setStatus(t.key)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              status === t.key
                ? 'bg-[#171717] text-[#FFFFFF]'
                : 'border border-[#E8DFD3] bg-[#FFFFFF] text-[#171717] hover:bg-[#F8F5F0]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="py-10 text-sm text-[#777777]">Memuat pesanan...</p>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-[#E8DFD3] bg-[#F8F5F0] py-14 text-center text-sm text-[#777777]">
          Belum ada pesanan pada kategori ini.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((ord) => (
            <div
              key={ord.id}
              className="rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF] p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8DFD3] pb-3">
                <div>
                  <p className="text-sm font-bold text-[#171717]">{ord.order_number}</p>
                  <p className="text-xs text-[#777777]">{formatDateTime(ord.created_at)}</p>
                </div>
                <div className="flex items-center gap-3">
                  {ord.tracking_number && (
                    <span className="flex items-center gap-1 rounded-full bg-[#F8F5F0] px-3 py-1 text-xs font-medium text-[#171717]">
                      <Truck className="h-3.5 w-3.5" />
                      Resi: {ord.tracking_number}
                    </span>
                  )}
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                      ORDER_STATUS_COLORS[ord.status] || ''
                    }`}
                  >
                    {ORDER_STATUS_LABELS[ord.status] || ord.status}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                {(ord.items || []).map((item) => (
                  <div key={item.id} className="flex items-center gap-3 text-sm">
                    <img
                      src={item.product_image || ''}
                      alt=""
                      className="h-14 w-12 rounded-lg object-cover bg-[#F8F5F0]"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-[#171717]">{item.product_name}</p>
                      <p className="text-xs text-[#777777]">
                        {item.size} / {item.color} &times; {item.quantity}
                      </p>
                    </div>
                    <span className="font-semibold text-[#171717]">
                      {formatRupiah(item.subtotal)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E8DFD3] pt-3">
                <div>
                  <span className="text-xs text-[#777777]">Total Pembayaran: </span>
                  <span className="text-base font-bold text-[#171717]">
                    {formatRupiah(ord.total_amount)}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link
                    to={`/customer/orders/${ord.id}`}
                    className="rounded-full border border-[#E8DFD3] px-4 py-1.5 text-xs font-semibold text-[#171717] hover:bg-[#F8F5F0]"
                  >
                    Detail &amp; Lacak
                  </Link>
                  {ord.status === 'unpaid' && (
                    <>
                      <Link
                        to={`/customer/payment/${ord.id}`}
                        className="rounded-full bg-[#171717] px-4 py-1.5 text-xs font-semibold text-[#FFFFFF]"
                      >
                        Bayar Sekarang
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleCancel(ord.id)}
                        className="rounded-full border border-red-200 px-4 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                      >
                        Batalkan
                      </button>
                    </>
                  )}
                  {ord.status === 'shipped' && (
                    <button
                      type="button"
                      onClick={() => handleConfirmReceived(ord.id)}
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-[#FFFFFF]"
                    >
                      <PackageCheck className="h-3.5 w-3.5" />
                      Pesanan Diterima
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
