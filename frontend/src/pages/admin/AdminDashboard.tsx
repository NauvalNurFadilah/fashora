import React, { useEffect, useState } from 'react';
import { AlertTriangle, BarChart3, CreditCard, Package, ShoppingBag, Users } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { formatDate, formatRupiah, ORDER_STATUS_LABELS } from '../../utils/format';

interface AdminDashboardData {
  metrics: {
    total_sales: number;
    total_transactions: number;
    total_customers: number;
    total_products: number;
  };
  best_sellers: Array<{
    id: number;
    name: string;
    sold_count: number;
    stock: number;
    price: number;
    image_url?: string;
  }>;
  low_stock: Array<{
    id: number;
    name: string;
    stock: number;
    price: number;
  }>;
  recent_orders: Array<{
    id: number;
    order_number: string;
    total_amount: number;
    status: string;
    customer_name: string;
    created_at: string;
  }>;
  daily_chart: Array<{ label: string; revenue: number; orders: number }>;
  monthly_chart: Array<{ label: string; revenue: number; orders: number }>;
}

export const AdminDashboard: React.FC = () => {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getDashboard()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="py-12 text-sm text-[#777777]">Memuat analitik admin...</div>;

  const m = data?.metrics;
  const maxDaily = Math.max(1, ...(data?.daily_chart || []).map((d) => Number(d.revenue)));

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#777777]">
          FASHORA Admin Studio
        </p>
        <h1 className="font-editorial text-3xl font-bold text-[#171717]">
          Dashboard Overview
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#E8DFD3] bg-[#F8F5F0] p-5">
          <div className="flex items-center justify-between text-xs text-[#777777]">
            <span>Total Penjualan</span>
            <BarChart3 className="h-4 w-4 text-[#171717]" />
          </div>
          <p className="mt-3 text-2xl font-bold text-[#171717]">
            {formatRupiah(m?.total_sales || 0)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF] p-5">
          <div className="flex items-center justify-between text-xs text-[#777777]">
            <span>Total Transaksi</span>
            <CreditCard className="h-4 w-4 text-[#171717]" />
          </div>
          <p className="mt-3 text-2xl font-bold text-[#171717]">{m?.total_transactions || 0}</p>
        </div>

        <div className="rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF] p-5">
          <div className="flex items-center justify-between text-xs text-[#777777]">
            <span>Total Customer</span>
            <Users className="h-4 w-4 text-[#171717]" />
          </div>
          <p className="mt-3 text-2xl font-bold text-[#171717]">{m?.total_customers || 0}</p>
        </div>

        <div className="rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF] p-5">
          <div className="flex items-center justify-between text-xs text-[#777777]">
            <span>Total Produk Aktif</span>
            <ShoppingBag className="h-4 w-4 text-[#171717]" />
          </div>
          <p className="mt-3 text-2xl font-bold text-[#171717]">{m?.total_products || 0}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF] p-6">
          <h2 className="text-base font-bold text-[#171717]">Grafik Penjualan Harian (14 Hari)</h2>
          <div className="mt-5 space-y-2.5">
            {(data?.daily_chart || []).length === 0 ? (
              <p className="text-xs text-[#777777]">Belum ada data transaksi harian.</p>
            ) : (
              data!.daily_chart.map((d) => (
                <div key={d.label} className="flex items-center gap-3 text-xs">
                  <span className="w-24 shrink-0 text-[#777777]">{d.label}</span>
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-[#F8F5F0]">
                    <div
                      className="h-full rounded-full bg-[#171717]"
                      style={{ width: `${Math.max(5, (Number(d.revenue) / maxDaily) * 100)}%` }}
                    />
                  </div>
                  <span className="w-24 text-right font-semibold text-[#171717]">
                    {formatRupiah(d.revenue)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF] p-6">
          <h2 className="text-base font-bold text-[#171717]">Penjualan Bulanan</h2>
          <div className="mt-5 space-y-3">
            {(data?.monthly_chart || []).length === 0 ? (
              <p className="text-xs text-[#777777]">Belum ada data penjualan bulanan.</p>
            ) : (
              data!.monthly_chart.map((mItem) => (
                <div
                  key={mItem.label}
                  className="flex items-center justify-between rounded-xl bg-[#F8F5F0] px-4 py-2.5 text-xs"
                >
                  <span className="font-semibold text-[#171717]">{mItem.label}</span>
                  <span className="text-[#777777]">{mItem.orders} pesanan</span>
                  <span className="font-bold text-[#171717]">{formatRupiah(mItem.revenue)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Best Sellers, Low Stock, Recent Orders */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF] p-5">
          <h2 className="text-sm font-bold text-[#171717]">Produk Terlaris</h2>
          <div className="mt-4 space-y-3">
            {(data?.best_sellers || []).map((p) => (
              <div key={p.id} className="flex items-center justify-between text-xs">
                <span className="line-clamp-1 font-medium text-[#171717]">{p.name}</span>
                <span className="shrink-0 font-bold text-[#171717]">{p.sold_count} terjual</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF] p-5">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-[#171717]">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            Stok Menipis (&le; 25)
          </h2>
          <div className="mt-4 space-y-3">
            {(data?.low_stock || []).map((p) => (
              <div key={p.id} className="flex items-center justify-between text-xs">
                <span className="line-clamp-1 font-medium text-[#171717]">{p.name}</span>
                <span className="shrink-0 rounded-full bg-amber-50 px-2.5 py-0.5 font-semibold text-amber-800">
                  Sisa {p.stock}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF] p-5">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-[#171717]">
            <Package className="h-4 w-4" />
            Pesanan Terbaru
          </h2>
          <div className="mt-4 space-y-3">
            {(data?.recent_orders || []).slice(0, 5).map((o) => (
              <div key={o.id} className="flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-[#171717]">{o.order_number}</p>
                  <p className="text-[#777777]">{o.customer_name} &bull; {formatDate(o.created_at)}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold">{formatRupiah(o.total_amount)}</p>
                  <p className="text-[10px] text-[#777777]">{ORDER_STATUS_LABELS[o.status]}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
