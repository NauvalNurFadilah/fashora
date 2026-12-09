import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';
import { formatDateTime, formatRupiah } from '../../utils/format';

interface PaymentRow {
  id: number;
  order_number: string;
  midtrans_order_id: string;
  payment_type: string | null;
  transaction_status: string;
  gross_amount: number;
  customer_name: string;
  paid_at: string | null;
  created_at: string;
}

export const AdminPaymentsPage: React.FC = () => {
  const [payments, setPayments] = useState<PaymentRow[]>([]);

  const load = () => {
    adminService.getAllPayments().then(setPayments);
  };

  useEffect(() => {
    load();
  }, []);

  const handleVerify = async (id: number) => {
    await adminService.verifyPayment(id, 'settlement');
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-editorial text-2xl font-bold text-[#171717]">
        Manajemen Pembayaran Midtrans
      </h1>

      <div className="overflow-x-auto rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF]">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F8F5F0] uppercase text-[#777777]">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Midtrans ID</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Metode</th>
              <th className="px-4 py-3">Nominal</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Waktu</th>
              <th className="px-4 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8DFD3]">
            {payments.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-bold text-[#171717]">{p.order_number}</td>
                <td className="px-4 py-3 text-[#777777]">{p.midtrans_order_id}</td>
                <td className="px-4 py-3">{p.customer_name}</td>
                <td className="px-4 py-3 uppercase">{p.payment_type || 'snap'}</td>
                <td className="px-4 py-3 font-bold">{formatRupiah(p.gross_amount)}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-[#F8F5F0] px-2.5 py-0.5 font-semibold">
                    {p.transaction_status}
                  </span>
                </td>
                <td className="px-4 py-3 text-[#777777]">
                  {formatDateTime(p.paid_at || p.created_at)}
                </td>
                <td className="px-4 py-3">
                  {p.transaction_status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => handleVerify(p.id)}
                      className="rounded-full bg-[#171717] px-3 py-1 font-semibold text-[#FFFFFF]"
                    >
                      Verifikasi Lunas
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {payments.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-sm text-[#777777]">
                  Belum ada transaksi pembayaran.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
