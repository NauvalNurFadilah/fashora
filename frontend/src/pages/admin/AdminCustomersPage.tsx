import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';
import { formatDateTime, formatRupiah } from '../../utils/format';

interface CustomerRow {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  login_count: number;
  logout_count: number;
  order_count: number;
  last_login_at: string | null;
  last_logout_at: string | null;
  total_orders: number;
  total_spent: number;
  created_at: string;
}

interface ActivityLogRow {
  id: number;
  user_id: number;
  user_name: string;
  user_email: string;
  user_role: string;
  action_type: string;
  description: string | null;
  ip_address: string | null;
  created_at: string;
}

export const AdminCustomersPage: React.FC = () => {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [logs, setLogs] = useState<ActivityLogRow[]>([]);
  const [detail, setDetail] = useState<{
    customer: CustomerRow;
    orders: Array<{ id: number; order_number: string; total_amount: number; status: string }>;
  } | null>(null);

  useEffect(() => {
    Promise.all([adminService.getCustomers(), adminService.getActivityLogs()]).then(
      ([custs, actLogs]) => {
        setCustomers(custs);
        setLogs(actLogs);
      }
    );
  }, []);

  const openDetail = async (id: number) => {
    const res = await adminService.getCustomerDetail(id);
    setDetail(res);
  };

  const actionLabels: Record<string, string> = {
    register: 'Buat Akun',
    login: 'Login',
    logout: 'Logout',
    add_to_cart: 'Tambah Keranjang',
    checkout: 'Checkout / Belanja',
    payment: 'Pembayaran',
  };

  return (
    <div className="space-y-8">
      <h1 className="font-editorial text-2xl font-bold text-[#171717]">
        Data Akun &amp; Aktivitas Pelanggan
      </h1>

      <div className="overflow-x-auto rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF]">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F8F5F0] uppercase text-[#777777]">
            <tr>
              <th className="px-4 py-3">Nama &amp; Role</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Masuk (Login)</th>
              <th className="px-4 py-3">Keluar (Logout)</th>
              <th className="px-4 py-3">Belanja (Order)</th>
              <th className="px-4 py-3">Total Belanja</th>
              <th className="px-4 py-3">Terakhir Login</th>
              <th className="px-4 py-3">Detail</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8DFD3]">
            {customers.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3">
                  <p className="font-bold text-[#171717]">{c.name}</p>
                  <span className="rounded-full bg-[#F8F5F0] px-2 py-0.5 text-[10px] uppercase text-[#777777]">
                    {c.role}
                  </span>
                </td>
                <td className="px-4 py-3">{c.email}</td>
                <td className="px-4 py-3 font-semibold text-emerald-700">
                  {c.login_count || 0}x
                </td>
                <td className="px-4 py-3 font-semibold text-[#777777]">
                  {c.logout_count || 0}x
                </td>
                <td className="px-4 py-3 font-semibold text-[#171717]">
                  {Math.max(c.order_count || 0, c.total_orders || 0)}x
                </td>
                <td className="px-4 py-3 font-semibold">{formatRupiah(c.total_spent)}</td>
                <td className="px-4 py-3 text-[#777777]">{formatDateTime(c.last_login_at)}</td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => openDetail(c.id)}
                    className="font-semibold text-[#171717] underline"
                  >
                    Riwayat
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {detail && (
        <div className="rounded-2xl border border-[#E8DFD3] bg-[#F8F5F0] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#171717]">
              Riwayat Transaksi: {detail.customer.name}
            </h2>
            <button
              type="button"
              onClick={() => setDetail(null)}
              className="text-xs font-semibold underline"
            >
              Tutup
            </button>
          </div>
          {detail.orders.length === 0 ? (
            <p className="text-xs text-[#777777]">Belum ada transaksi.</p>
          ) : (
            <div className="space-y-2">
              {detail.orders.map((o) => (
                <div
                  key={o.id}
                  className="flex justify-between rounded-xl bg-[#FFFFFF] px-4 py-2 text-xs"
                >
                  <span className="font-semibold">{o.order_number}</span>
                  <span>{o.status}</span>
                  <span className="font-bold">{formatRupiah(o.total_amount)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Log Aktivitas Login / Register / Logout / Belanja */}
      <div className="space-y-3">
        <h2 className="font-editorial text-xl font-bold text-[#171717]">
          Log Aktivitas Akun (`user_activity_logs`)
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8F5F0] uppercase text-[#777777]">
              <tr>
                <th className="px-4 py-3">Waktu</th>
                <th className="px-4 py-3">Nama Akun</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Aktivitas</th>
                <th className="px-4 py-3">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8DFD3]">
              {logs.map((l) => (
                <tr key={l.id}>
                  <td className="px-4 py-3 text-[#777777]">{formatDateTime(l.created_at)}</td>
                  <td className="px-4 py-3 font-semibold text-[#171717]">{l.user_name}</td>
                  <td className="px-4 py-3">{l.user_email}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-[#F8F5F0] px-2.5 py-0.5 font-semibold text-[#171717]">
                      {actionLabels[l.action_type] || l.action_type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#777777]">{l.description || '-'}</td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-[#777777]">
                    Belum ada log aktivitas tercatat.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
