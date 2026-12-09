import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, CreditCard, QrCode, ShieldCheck, Smartphone, Wallet, X } from 'lucide-react';
import { orderService } from '../../services/orderService';
import { paymentService } from '../../services/paymentService';
import type { Order } from '../../types/order';
import { formatRupiah } from '../../utils/format';

declare global {
  interface Window {
    snap?: {
      pay: (
        token: string,
        callbacks?: {
          onSuccess?: (result: unknown) => void;
          onPending?: (result: unknown) => void;
          onError?: (result: unknown) => void;
          onClose?: () => void;
        }
      ) => void;
    };
  }
}

export const PaymentPage: React.FC = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [selectedChannel, setSelectedChannel] = useState('qris');
  const [snapToken, setSnapToken] = useState('');
  const [redirectUrl, setRedirectUrl] = useState('');
  const [qrImageUrl, setQrImageUrl] = useState('/assets/img/image.png');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [message, setMessage] = useState('');
  const [showSnapModal, setShowSnapModal] = useState(false);

  useEffect(() => {
    paymentService
      .getQrConfig()
      .then((res) => {
        if (res?.qr_image_url) setQrImageUrl(res.qr_image_url);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!orderId) return;
    orderService
      .getOrderDetail(orderId)
      .then((ord) => {
        setOrder(ord);
        if (ord.snap_token) setSnapToken(ord.snap_token);
        if (ord.redirect_url) setRedirectUrl(ord.redirect_url);
      })
      .finally(() => setLoading(false));
  }, [orderId]);

  const handleOpenMidtransSnap = async () => {
    if (!order) return;
    setProcessing(true);
    setMessage('');
    try {
      const pay = await paymentService.createPayment(order.id, order.total_amount);
      setSnapToken(pay.token);
      setRedirectUrl(pay.redirect_url);
      if (pay.qr_image_url) setQrImageUrl(pay.qr_image_url);

      if (window.snap && pay.token && !pay.is_simulated) {
        window.snap.pay(pay.token, {
          onSuccess: async () => {
            await paymentService.simulatePayment(order.id, selectedChannel);
            navigate(`/customer/orders/${order.id}`);
          },
          onPending: () => {
            setMessage('Pembayaran menunggu penyelesaian di Midtrans.');
          },
          onError: () => {
            setMessage('Terjadi kesalahan saat memproses pembayaran Midtrans.');
          },
        });
      } else if (pay.redirect_url) {
        window.open(pay.redirect_url, '_blank');
      } else {
        setShowSnapModal(true);
      }
    } catch {
      setMessage('Gagal membuat token pembayaran Midtrans.');
    } finally {
      setProcessing(false);
    }
  };

  const handleSimulateSuccess = async () => {
    if (!order) return;
    setProcessing(true);
    try {
      await paymentService.simulatePayment(order.id, selectedChannel);
      setShowSnapModal(false);
      navigate(`/customer/orders/${order.id}`);
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <div className="py-12 text-sm text-[#777777]">Memuat halaman pembayaran...</div>;
  if (!order) return <div className="py-12 text-sm">Pesanan tidak ditemukan.</div>;

  const channels = [
    { id: 'qris', label: 'QRIS (Semua E-Wallet & M-Banking)', icon: QrCode },
    { id: 'bca_va', label: 'Virtual Account (BCA / Mandiri / BRI / BNI)', icon: CreditCard },
    { id: 'gopay', label: 'E-Wallet (GoPay / ShopeePay / DANA)', icon: Smartphone },
    { id: 'credit_card', label: 'Kartu Kredit / Debit Online', icon: Wallet },
  ];

  const vaNumber = `80010${String(order.id).padStart(4, '0')}88271`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#777777]">
            Pembayaran Midtrans
          </p>
          <h1 className="font-editorial text-2xl font-bold text-[#171717]">
            Invoice #{order.order_number}
          </h1>
        </div>
        <span className="rounded-full bg-[#F8F5F0] px-4 py-1.5 text-xs font-semibold text-[#171717]">
          Status: {order.status === 'unpaid' ? 'Menunggu Pembayaran' : 'Sudah Dibayar'}
        </span>
      </div>

      {order.status !== 'unpaid' ? (
        <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-8 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
          <h2 className="mt-3 text-xl font-bold text-[#171717]">Pembayaran Berhasil!</h2>
          <p className="mt-1 text-sm text-[#777777]">
            Pesanan Anda sedang diproses dan tersimpan di database MySQL (`orders` &amp; `payments`).
          </p>
          <Link
            to={`/customer/orders/${order.id}`}
            className="mt-5 inline-block rounded-full bg-[#171717] px-6 py-2.5 text-sm font-semibold text-[#FFFFFF]"
          >
            Lihat Detail &amp; Tracking Pesanan
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <div className="rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF] p-6">
              <h2 className="text-base font-bold text-[#171717]">
                Pilih Kanal Pembayaran
              </h2>
              <div className="mt-4 space-y-3">
                {channels.map((ch) => {
                  const Icon = ch.icon;
                  return (
                    <label
                      key={ch.id}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                        selectedChannel === ch.id
                          ? 'border-[#171717] bg-[#F8F5F0]'
                          : 'border-[#E8DFD3] hover:bg-[#F8F5F0]/50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="channel"
                        checked={selectedChannel === ch.id}
                        onChange={() => setSelectedChannel(ch.id)}
                      />
                      <Icon className="h-5 w-5 text-[#171717]" />
                      <span className="text-sm font-medium text-[#171717]">{ch.label}</span>
                    </label>
                  );
                })}
              </div>

              {selectedChannel === 'qris' && (
                <div className="mt-5 flex flex-col items-center rounded-2xl border border-[#E8DFD3] bg-[#F8F5F0] p-4 text-center sm:flex-row sm:text-left sm:gap-5">
                  <img
                    src={qrImageUrl}
                    alt="QRIS Pembayaran FASHORA"
                    className="h-32 w-32 rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] object-contain p-1.5"
                  />
                  <div>
                    <p className="text-sm font-bold text-[#171717]">QRIS FASHORA Siap Scan</p>
                    <p className="mt-1 text-xs text-[#777777]">
                      Scan QR di samping atau klik &ldquo;Bayar dengan Midtrans Snap&rdquo; untuk membuka tampilan pembayaran penuh.
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-6 rounded-2xl bg-[#F8F5F0] p-4 text-xs text-[#777777]">
                <p className="font-semibold text-[#171717]">Instruksi Pembayaran:</p>
                <ol className="mt-2 list-decimal space-y-1 pl-4">
                  <li>Klik tombol &ldquo;Bayar dengan Midtrans Snap&rdquo; di samping.</li>
                  <li>Scan QR Code atau pilih Virtual Account / E-Wallet / Kartu pada popup.</li>
                  <li>Klik konfirmasi pembayaran agar status otomatis berubah dan tercatat di MySQL.</li>
                </ol>
              </div>
            </div>
          </div>

          <div className="h-fit rounded-3xl border border-[#E8DFD3] bg-[#F8F5F0] p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#171717]">
              <ShieldCheck className="h-4 w-4" />
              Midtrans Secure Gateway
            </div>
            <div>
              <p className="text-xs text-[#777777]">Total Tagihan</p>
              <p className="mt-1 text-2xl font-bold text-[#171717]">
                {formatRupiah(order.total_amount)}
              </p>
            </div>
            <div className="text-xs text-[#777777]">
              <p>No. Transaksi: <strong className="text-[#171717]">{order.order_number}</strong></p>
              {snapToken && (
                <p className="mt-1 break-all">Snap Token: {snapToken}</p>
              )}
            </div>

            {message && (
              <p className="rounded-xl bg-[#FFFFFF] p-3 text-xs text-[#171717]">{message}</p>
            )}

            <button
              type="button"
              disabled={processing}
              onClick={handleOpenMidtransSnap}
              className="w-full rounded-full bg-[#171717] py-3 text-sm font-semibold text-[#FFFFFF] hover:bg-[#333333] disabled:opacity-50"
            >
              {processing ? 'Menghubungkan...' : 'Bayar dengan Midtrans Snap'}
            </button>

            {redirectUrl && (
              <a
                href={redirectUrl}
                target="_blank"
                rel="noreferrer"
                className="block w-full rounded-full border border-[#171717] py-2.5 text-center text-xs font-semibold text-[#171717]"
              >
                Buka Halaman Pembayaran Midtrans
              </a>
            )}

            <button
              type="button"
              disabled={processing}
              onClick={handleSimulateSuccess}
              className="w-full rounded-full border border-[#171717] bg-[#FFFFFF] py-2.5 text-xs font-semibold text-[#171717] hover:bg-[#E8DFD3]"
            >
              Konfirmasi Bayar (Simulasi Sandbox)
            </button>
          </div>
        </div>
      )}

      {/* Midtrans Snap Interactive Modal */}
      {showSnapModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md overflow-hidden rounded-3xl bg-[#FFFFFF] shadow-2xl">
            <div className="flex items-center justify-between bg-[#171717] px-6 py-4 text-[#FFFFFF]">
              <div>
                <p className="text-[11px] uppercase tracking-widest text-[#E8DFD3]">
                  Midtrans Snap Sandbox
                </p>
                <p className="font-editorial text-lg font-bold">FASHORA Store</p>
              </div>
              <button
                type="button"
                onClick={() => setShowSnapModal(false)}
                className="rounded-full p-1 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="flex items-center justify-between rounded-2xl bg-[#F8F5F0] p-4">
                <div>
                  <p className="text-xs text-[#777777]">Total Pembayaran</p>
                  <p className="text-xl font-bold text-[#171717]">
                    {formatRupiah(order.total_amount)}
                  </p>
                </div>
                <div className="text-right text-xs text-[#777777]">
                  <p>Order ID</p>
                  <p className="font-mono font-semibold text-[#171717]">
                    {order.order_number}
                  </p>
                </div>
              </div>

              {selectedChannel === 'qris' && (
                <div className="rounded-2xl border border-[#E8DFD3] p-4 text-center">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
                    Scan QRIS Pembayaran
                  </p>
                  <div className="mx-auto my-3 flex h-48 w-48 items-center justify-center overflow-hidden rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF] p-2">
                    <img
                      src={qrImageUrl}
                      alt="QRIS FASHORA"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <p className="text-xs text-[#777777]">
                    Scan kode QR di atas menggunakan GoPay, OVO, DANA, ShopeePay, atau Mobile Banking.
                  </p>
                </div>
              )}

              {selectedChannel === 'bca_va' && (
                <div className="rounded-2xl border border-[#E8DFD3] p-4 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#777777]">
                    Nomor Virtual Account
                  </p>
                  <p className="font-mono text-xl font-bold tracking-wider text-[#171717]">
                    {vaNumber}
                  </p>
                  <p className="text-xs text-[#777777]">
                    Transfer sesuai nominal ke nomor Virtual Account di atas.
                  </p>
                </div>
              )}

              {selectedChannel === 'gopay' && (
                <div className="rounded-2xl border border-[#E8DFD3] p-4 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#777777]">
                    E-Wallet Payment (GoPay / ShopeePay / DANA)
                  </p>
                  <p className="text-sm font-semibold text-[#171717]">
                    Kode Bayar: <span className="font-mono">{vaNumber}</span>
                  </p>
                  <p className="text-xs text-[#777777]">
                    Klik tombol konfirmasi di bawah untuk menyelesaikan pembayaran e-wallet.
                  </p>
                </div>
              )}

              {selectedChannel === 'credit_card' && (
                <div className="rounded-2xl border border-[#E8DFD3] p-4 space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#777777]">
                    Kartu Kredit / Debit Online
                  </p>
                  <input
                    type="text"
                    readOnly
                    value="4811 1111 1111 1114"
                    className="w-full rounded-xl border border-[#E8DFD3] bg-[#F8F5F0] px-3 py-2 font-mono text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      readOnly
                      value="12/28"
                      className="rounded-xl border border-[#E8DFD3] bg-[#F8F5F0] px-3 py-2 font-mono text-xs"
                    />
                    <input
                      type="text"
                      readOnly
                      value="123"
                      className="rounded-xl border border-[#E8DFD3] bg-[#F8F5F0] px-3 py-2 font-mono text-xs"
                    />
                  </div>
                </div>
              )}

              <button
                type="button"
                disabled={processing}
                onClick={handleSimulateSuccess}
                className="w-full rounded-full bg-[#171717] py-3 text-sm font-semibold text-[#FFFFFF] hover:bg-[#333333] disabled:opacity-50"
              >
                {processing ? 'Memverifikasi Pembayaran...' : 'Bayar Sekarang & Konfirmasi'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
