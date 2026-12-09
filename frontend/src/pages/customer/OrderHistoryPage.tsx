import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download } from 'lucide-react';
import { orderService } from '../../services/orderService';
import type { Order } from '../../types/order';
import { formatDate, formatRupiah, ORDER_STATUS_LABELS } from '../../utils/format';

export const OrderHistoryPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderService
      .getMyOrders('all')
      .then(setOrders)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="font-editorial text-2xl font-bold text-[#171717]">Riwayat Pembelian</h1>

      {loading ? (
        <p className="text-sm text-[#777777]">Memuat riwayat...</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF]">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F8F5F0] text-xs uppercase text-[#777777]">
              <tr>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">No. Pesanan</th>
                <th className="px-4 py-3">Produk</th>
                <th className="px-4 py-3">Metode</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8DFD3]">
              {orders.map((ord) => (
                <tr key={ord.id}>
                  <td className="px-4 py-3 text-xs text-[#777777]">{formatDate(ord.created_at)}</td>
                  <td className="px-4 py-3 font-semibold text-[#171717]">{ord.order_number}</td>
                  <td className="px-4 py-3 text-xs text-[#777777]">
                    {(ord.items || []).map((i) => `${i.product_name} (x${i.quantity})`).join(', ')}
                  </td>
                  <td className="px-4 py-3 text-xs">{ord.payment_type || ord.payment_method}</td>
                  <td className="px-4 py-3 font-bold text-[#171717]">
                    {formatRupiah(ord.total_amount)}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {ORDER_STATUS_LABELS[ord.status] || ord.status}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      to={`/customer/orders/${ord.id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#171717] hover:underline"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Invoice
                    </Link>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-sm text-[#777777]">
                    Belum ada riwayat transaksi.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
