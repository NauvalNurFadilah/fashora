import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, Heart, Package, ShoppingBag, Truck } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { customerService } from '../../services/customerService';
import { formatDate, formatRupiah, ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from '../../utils/format';

interface DashboardData {
  summary: {
    total_orders: number;
    total_spent: number;
    unpaid_count: number;
    processing_count: number;
    shipped_count: number;
    completed_count: number;
    wishlist_count: number;
  };
  recent_orders: Array<{
    id: number;
    order_number: string;
    total_amount: number;
    status: string;
    created_at: string;
  }>;
  recent_activities: Array<{
    id: number;
    title: string;
    message: string;
    created_at: string;
  }>;
}

export const CustomerDashboard: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    customerService
      .getDashboardSummary()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-12 text-sm text-[#777777]">Memuat dashboard pelanggan...</div>;
  }

  const s = data?.summary;

  const cards = [
    { label: 'Total Pembelian', value: formatRupiah(s?.total_spent || 0), icon: ShoppingBag },
    { label: 'Belum Dibayar', value: String(s?.unpaid_count || 0), icon: Clock },
    { label: 'Diproses / Dikirim', value: String((s?.processing_count || 0) + (s?.shipped_count || 0)), icon: Truck },
    { label: 'Pesanan Selesai', value: String(s?.completed_count || 0), icon: CheckCircle2 },
    { label: 'Produk Favorit', value: String(s?.wishlist_count || 0), icon: Heart },
  ];

  return (
    <div className="space-y-8">
      <div className="rounded-3xl border border-[#E8DFD3] bg-[#F8F5F0] p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#777777]">
          Selamat Datang Kembali
        </p>
        <h1 className="font-editorial mt-1 text-3xl font-bold text-[#171717]">
          Halo, {user?.name}
        </h1>
        <p className="mt-2 text-sm text-[#777777]">
          Pantau ringkasan pesanan, produk favorit, dan aktivitas belanja Anda di FASHORA.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF] p-5"
            >
              <div className="flex items-center justify-between text-[#777777]">
                <span className="text-xs font-medium">{card.label}</span>
                <Icon className="h-4 w-4 text-[#171717]" />
              </div>
              <p className="mt-3 text-xl font-bold text-[#171717]">{card.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF] p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#171717]">
              <Package className="h-4 w-4" />
              Ringkasan Pesanan Terbaru
            </h2>
            <Link to="/customer/orders" className="text-xs font-semibold underline">
              Lihat Semua
            </Link>
          </div>
          {(data?.recent_orders || []).length === 0 ? (
            <p className="text-sm text-[#777777]">Belum ada pesanan.</p>
          ) : (
            <div className="space-y-3">
              {data!.recent_orders.map((ord) => (
                <Link
                  key={ord.id}
                  to={`/customer/orders/${ord.id}`}
                  className="flex items-center justify-between rounded-xl border border-[#E8DFD3] p-3.5 transition hover:bg-[#F8F5F0]"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#171717]">{ord.order_number}</p>
                    <p className="text-xs text-[#777777]">{formatDate(ord.created_at)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-[#171717]">
                      {formatRupiah(ord.total_amount)}
                    </p>
                    <span
                      className={`mt-1 inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                        ORDER_STATUS_COLORS[ord.status] || ''
                      }`}
                    >
                      {ORDER_STATUS_LABELS[ord.status] || ord.status}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF] p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#171717]">Aktivitas Terakhir</h2>
            <Link to="/customer/notifications" className="text-xs font-semibold underline">
              Notifikasi
            </Link>
          </div>
          {(data?.recent_activities || []).length === 0 ? (
            <p className="text-sm text-[#777777]">Belum ada aktivitas terbaru.</p>
          ) : (
            <div className="space-y-3">
              {data!.recent_activities.map((act) => (
                <div key={act.id} className="rounded-xl bg-[#F8F5F0] p-3.5">
                  <p className="text-xs font-semibold text-[#171717]">{act.title}</p>
                  <p className="mt-1 text-xs text-[#777777]">{act.message}</p>
                  <p className="mt-1 text-[10px] text-[#777777]">{formatDate(act.created_at)}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
