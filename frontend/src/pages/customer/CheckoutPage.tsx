import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../hooks/useAuth';
import { customerService } from '../../services/customerService';
import { orderService } from '../../services/orderService';
import { productService } from '../../services/productService';
import type { UserAddress } from '../../types/user';
import { formatRupiah } from '../../utils/format';

const COURIER_OPTIONS = [
  { courier: 'JNE', services: [{ code: 'REG', label: 'REG (2-3 Hari)', cost: 18000 }, { code: 'YES', label: 'YES (1 Hari)', cost: 32000 }] },
  { courier: 'JNT', services: [{ code: 'EZ', label: 'EZ (2-3 Hari)', cost: 17000 }, { code: 'EXPRESS', label: 'Express (1-2 Hari)', cost: 28000 }] },
  { courier: 'SICEPAT', services: [{ code: 'REG', label: 'REG (2-3 Hari)', cost: 16000 }, { code: 'BEST', label: 'BEST (1 Hari)', cost: 29000 }] },
];

export const CheckoutPage: React.FC = () => {
  const { items, refreshCart } = useCart();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const state = (location.state || {}) as {
    voucherCode?: string;
    directItem?: {
      product_id: number;
      variant_id?: number | null;
      product_name: string;
      image_url: string;
      price: number;
      size: string;
      color: string;
      quantity: number;
    };
  };

  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | ''>('');
  const [recipientName, setRecipientName] = useState(user?.name || '');
  const [recipientPhone, setRecipientPhone] = useState(user?.phone || '');
  const [shippingAddress, setShippingAddress] = useState('');
  const [courier, setCourier] = useState('JNE');
  const [shippingService, setShippingService] = useState('REG');
  const [paymentMethod, setPaymentMethod] = useState('Midtrans Snap');
  const [voucherCode, setVoucherCode] = useState(state.voucherCode || '');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [voucherMsg, setVoucherMsg] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    customerService.getAddresses().then((list) => {
      setAddresses(list);
      const primary = list.find((a) => a.is_primary) || list[0];
      if (primary) {
        setSelectedAddressId(primary.id);
        setRecipientName(primary.recipient_name);
        setRecipientPhone(primary.phone);
        setShippingAddress(
          `${primary.address_line}, ${primary.city}, ${primary.province} ${primary.postal_code}`
        );
      }
    });
  }, []);

  const checkoutItems = state.directItem
    ? [
        {
          id: 0,
          product_id: state.directItem.product_id,
          variant_id: state.directItem.variant_id || null,
          product_name: state.directItem.product_name,
          image_url: state.directItem.image_url,
          final_price: state.directItem.price,
          size: state.directItem.size,
          color: state.directItem.color,
          quantity: state.directItem.quantity,
        },
      ]
    : items.filter((i) => i.is_selected);

  const subtotal = checkoutItems.reduce(
    (s, i) => s + Number(i.final_price) * Number(i.quantity),
    0
  );

  const selectedCourierObj = COURIER_OPTIONS.find((c) => c.courier === courier) || COURIER_OPTIONS[0];
  const selectedServiceObj =
    selectedCourierObj.services.find((s) => s.code === shippingService) ||
    selectedCourierObj.services[0];
  const shippingCost = subtotal >= 500000 ? 0 : selectedServiceObj.cost;
  const totalAmount = Math.max(0, subtotal + shippingCost - discountAmount);

  const handleSelectAddress = (addrId: string) => {
    if (!addrId) {
      setSelectedAddressId('');
      return;
    }
    const addr = addresses.find((a) => a.id === Number(addrId));
    if (addr) {
      setSelectedAddressId(addr.id);
      setRecipientName(addr.recipient_name);
      setRecipientPhone(addr.phone);
      setShippingAddress(
        `${addr.address_line}, ${addr.city}, ${addr.province} ${addr.postal_code}`
      );
    }
  };

  const handleApplyVoucher = async () => {
    if (!voucherCode.trim()) return;
    try {
      const res = await productService.validateVoucher(
        voucherCode.trim(),
        subtotal,
        shippingCost
      );
      setDiscountAmount(res.data.discount_amount);
      setVoucherMsg(`Voucher diterapkan (-${formatRupiah(res.data.discount_amount)})`);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setDiscountAmount(0);
      setVoucherMsg(axiosErr.response?.data?.message || 'Voucher tidak valid');
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (checkoutItems.length === 0) {
      setError('Tidak ada produk yang dipilih');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const created = await orderService.createOrder({
        address_id: selectedAddressId ? Number(selectedAddressId) : undefined,
        recipient_name: recipientName,
        recipient_phone: recipientPhone,
        shipping_address: shippingAddress,
        courier,
        shipping_service: selectedServiceObj.code,
        voucher_code: discountAmount > 0 ? voucherCode : undefined,
        payment_method: paymentMethod,
        notes,
        direct_items: state.directItem
          ? [
              {
                product_id: state.directItem.product_id,
                variant_id: state.directItem.variant_id,
                size: state.directItem.size,
                color: state.directItem.color,
                quantity: state.directItem.quantity,
              },
            ]
          : undefined,
      });

      await refreshCart();
      navigate(`/customer/payment/${created.id}`);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setError(axiosErr.response?.data?.message || 'Gagal membuat pesanan');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handlePlaceOrder} className="space-y-6">
      <h1 className="font-editorial text-2xl font-bold text-[#171717]">Checkout Pesanan</h1>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Recipient & Address */}
          <div className="rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF] p-6 space-y-4">
            <h2 className="text-base font-bold text-[#171717]">1. Alamat Pengiriman</h2>
            {addresses.length > 0 && (
              <div>
                <label className="text-xs font-semibold text-[#777777]">
                  Pilih dari Buku Alamat
                </label>
                <select
                  value={selectedAddressId}
                  onChange={(e) => handleSelectAddress(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#E8DFD3] px-3.5 py-2.5 text-sm"
                >
                  <option value="">-- Input Alamat Manual --</option>
                  {addresses.map((a) => (
                    <option key={a.id} value={a.id}>
                      [{a.label}] {a.recipient_name} - {a.city} {a.is_primary ? '(Utama)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-[#777777]">Nama Penerima</label>
                <input
                  type="text"
                  required
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E8DFD3] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#777777]">Nomor Telepon</label>
                <input
                  type="tel"
                  required
                  value={recipientPhone}
                  onChange={(e) => setRecipientPhone(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E8DFD3] px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#777777]">Alamat Lengkap</label>
              <textarea
                required
                rows={3}
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="Nama jalan, nomor rumah, kecamatan, kota, provinsi, kode pos"
                className="mt-1 w-full rounded-xl border border-[#E8DFD3] px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          {/* Courier & Payment */}
          <div className="rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF] p-6 space-y-4">
            <h2 className="text-base font-bold text-[#171717]">
              2. Kurir &amp; Metode Pembayaran
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-[#777777]">Kurir Pengiriman</label>
                <select
                  value={courier}
                  onChange={(e) => {
                    const nextCourier = e.target.value;
                    setCourier(nextCourier);
                    const found = COURIER_OPTIONS.find((c) => c.courier === nextCourier);
                    if (found) setShippingService(found.services[0].code);
                  }}
                  className="mt-1 w-full rounded-xl border border-[#E8DFD3] px-3.5 py-2.5 text-sm"
                >
                  {COURIER_OPTIONS.map((c) => (
                    <option key={c.courier} value={c.courier}>
                      {c.courier}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-[#777777]">Layanan Pengiriman</label>
                <select
                  value={shippingService}
                  onChange={(e) => setShippingService(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E8DFD3] px-3.5 py-2.5 text-sm"
                >
                  {selectedCourierObj.services.map((s) => (
                    <option key={s.code} value={s.code}>
                      {s.label} - {subtotal >= 500000 ? 'GRATIS' : formatRupiah(s.cost)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#777777]">Metode Pembayaran</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#E8DFD3] px-3.5 py-2.5 text-sm"
              >
                <option value="Midtrans Snap">Midtrans Snap (QRIS, VA, E-Wallet, Kartu Kredit)</option>
                <option value="QRIS">QRIS Instant</option>
                <option value="Virtual Account">Bank Virtual Account</option>
                <option value="E-Wallet">E-Wallet (GoPay / ShopeePay / OVO)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#777777]">Catatan Pesanan (Opsional)</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Misal: Tolong bungkus kado / kirim sore hari"
                className="mt-1 w-full rounded-xl border border-[#E8DFD3] px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="h-fit rounded-3xl border border-[#E8DFD3] bg-[#F8F5F0] p-6 space-y-4">
          <h2 className="text-base font-bold text-[#171717]">Ringkasan Pesanan</h2>
          <div className="space-y-3 border-b border-[#E8DFD3] pb-4">
            {checkoutItems.map((it, idx) => (
              <div key={idx} className="flex items-center gap-3 text-xs">
                <img
                  src={it.image_url || ''}
                  alt=""
                  className="h-12 w-10 rounded-lg object-cover bg-[#FFFFFF]"
                />
                <div className="flex-1">
                  <p className="font-semibold text-[#171717] line-clamp-1">{it.product_name}</p>
                  <p className="text-[#777777]">
                    {it.size} / {it.color} &times; {it.quantity}
                  </p>
                </div>
                <span className="font-semibold text-[#171717]">
                  {formatRupiah(Number(it.final_price) * Number(it.quantity))}
                </span>
              </div>
            ))}
          </div>

          <div>
            <div className="flex gap-2">
              <input
                type="text"
                value={voucherCode}
                onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                placeholder="Kode Voucher"
                className="w-full rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3 py-2 text-xs uppercase"
              />
              <button
                type="button"
                onClick={handleApplyVoucher}
                className="rounded-xl bg-[#171717] px-3 py-2 text-xs font-semibold text-[#FFFFFF]"
              >
                Cek
              </button>
            </div>
            {voucherMsg && <p className="mt-1 text-xs text-[#171717]">{voucherMsg}</p>}
          </div>

          <div className="space-y-2 border-t border-[#E8DFD3] pt-4 text-sm">
            <div className="flex justify-between text-[#777777]">
              <span>Subtotal</span>
              <span>{formatRupiah(subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#777777]">
              <span>Ongkos Kirim ({courier})</span>
              <span>{shippingCost === 0 ? 'GRATIS' : formatRupiah(shippingCost)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Diskon Voucher</span>
                <span>-{formatRupiah(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-[#E8DFD3] pt-3 text-base font-bold text-[#171717]">
              <span>Total Pembayaran</span>
              <span>{formatRupiah(totalAmount)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || checkoutItems.length === 0}
            className="w-full rounded-full bg-[#171717] py-3.5 text-sm font-semibold text-[#FFFFFF] transition hover:bg-[#333333] disabled:opacity-40"
          >
            {submitting ? 'Membuat Pesanan...' : 'Buat Pesanan & Bayar'}
          </button>
        </div>
      </div>
    </form>
  );
};
