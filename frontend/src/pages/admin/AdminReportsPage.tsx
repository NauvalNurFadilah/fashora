import React, { useEffect, useState } from 'react';
import { Printer } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { formatRupiah, ORDER_STATUS_LABELS } from '../../utils/format';

interface ReportData {
  sales_by_status: Array<{ status: string; count: number; total: number }>;
  top_products: Array<{
    id: number;
    name: string;
    category_name: string;
    sold_count: number;
    stock: number;
    est_revenue: number;
  }>;
  stock_report: Array<{
    id: number;
    name: string;
    category_name: string;
    stock: number;
    sold_count: number;
  }>;
}

export const AdminReportsPage: React.FC = () => {
  const [report, setReport] = useState<ReportData | null>(null);

  useEffect(() => {
    adminService.getReports().then(setReport);
  }, []);

  if (!report) return <div className="py-12 text-sm text-[#777777]">Memuat laporan...</div>;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between no-print">
        <h1 className="font-editorial text-2xl font-bold text-[#171717]">
          Laporan Penjualan &amp; Stok
        </h1>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-full bg-[#171717] px-5 py-2 text-xs font-semibold text-[#FFFFFF]"
        >
          <Printer className="h-4 w-4" />
          Cetak / PDF Laporan
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {report.sales_by_status.map((s) => (
          <div key={s.status} className="rounded-2xl border border-[#E8DFD3] bg-[#F8F5F0] p-5">
            <p className="text-xs font-semibold uppercase text-[#777777]">
              {ORDER_STATUS_LABELS[s.status] || s.status}
            </p>
            <p className="mt-2 text-xl font-bold text-[#171717]">{formatRupiah(s.total)}</p>
            <p className="mt-1 text-xs text-[#777777]">{s.count} transaksi</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF] p-6">
        <h2 className="mb-4 text-base font-bold text-[#171717]">Laporan Produk Terlaris</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8F5F0] uppercase text-[#777777]">
              <tr>
                <th className="px-4 py-3">Produk</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Terjual</th>
                <th className="px-4 py-3">Stok Sisa</th>
                <th className="px-4 py-3">Estimasi Omzet</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8DFD3]">
              {report.top_products.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-semibold">{p.name}</td>
                  <td className="px-4 py-3">{p.category_name || '-'}</td>
                  <td className="px-4 py-3">{p.sold_count}</td>
                  <td className="px-4 py-3">{p.stock}</td>
                  <td className="px-4 py-3 font-bold">{formatRupiah(p.est_revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
