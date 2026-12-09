import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { productService } from '../../services/productService';
import { formatRupiah } from '../../utils/format';

export const CartPage: React.FC = () => {
  const { items, selectedSubtotal, updateItem, selectAll, removeItem } = useCart();
  const navigate = useNavigate();
  const [voucherCode, setVoucherCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [voucherMsg, setVoucherMsg] = useState('');

  const allSelected = items.length > 0 && items.every((i) => i.is_selected);

  const handleApplyVoucher = async () => {
    if (!voucherCode.trim()) return;
    try {
      const res = await productService.validateVoucher(voucherCode.trim(), selectedSubtotal);
      setDiscount(res.data.discount_amount);
      setVoucherMsg(`Voucher ${res.data.voucher.code} diterapkan (-${formatRupiah(res.data.discount_amount)})`);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setDiscount(0);
      setVoucherMsg(axiosErr.response?.data?.message || 'Voucher tidak valid');
    }
  };

  const totalPayment = Math.max(0, selectedSubtotal - discount);

  return (
    <div className="space-y-6">
      <h1 className="font-editorial text-2xl font-bold text-[#171717]">
        Keranjang Belanja ({items.length})
      </h1>

      {items.length === 0 ? (
        <div className="rounded-3xl border border-[#E8DFD3] bg-[#F8F5F0] py-16 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-[#777777]" />
          <p className="mt-4 text-base font-semibold text-[#171717]">
            Keranjang Anda masih kosong
          </p>
          <p className="mt-1 text-sm text-[#777777]">
            Yuk temukan koleksi pakaian, sepatu, dan aksesoris favorit Anda.
          </p>
          <Link
            to="/shop"
            className="mt-5 inline-block rounded-full bg-[#171717] px-6 py-2.5 text-sm font-semibold text-[#FFFFFF]"
          >
            Belanja Sekarang
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <div className="flex items-center justify-between rounded-2xl border border-[#E8DFD3] bg-[#F8F5F0] px-5 py-3">
              <label className="flex items-center gap-3 text-sm font-medium text-[#171717]">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={(e) => selectAll(e.target.checked)}
                />
                Pilih Semua Produk
              </label>
              <span className="text-xs text-[#777777]">
                {items.filter((i) => i.is_selected).length} item dipilih
              </span>
            </div>

            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF] p-4 sm:flex-row sm:items-center"
              >
                <input
                  type="checkbox"
                  checked={Boolean(item.is_selected)}
                  onChange={(e) => updateItem(item.id, { is_selected: e.target.checked })}
                  className="h-4 w-4"
                />

                <img
                  src={item.image_url || ''}
                  alt={item.product_name}
                  className="h-24 w-20 rounded-xl object-cover bg-[#F8F5F0]"
                />

                <div className="flex-1">
                  <Link
                    to={`/product/${item.product_id}`}
                    className="text-sm font-semibold text-[#171717] hover:underline"
                  >
                    {item.product_name}
                  </Link>
                  <p className="mt-1 text-xs text-[#777777]">
                    Ukuran: <strong className="text-[#171717]">{item.size}</strong> &bull; Warna:{' '}
                    <strong className="text-[#171717]">{item.color}</strong>
                  </p>
                  <p className="mt-2 text-sm font-bold text-[#171717]">
                    {formatRupiah(item.final_price)}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="inline-flex items-center rounded-full border border-[#E8DFD3]">
                    <button
                      type="button"
                      onClick={() =>
                        updateItem(item.id, { quantity: Math.max(1, item.quantity - 1) })
                      }
                      className="p-2 hover:bg-[#F8F5F0] rounded-l-full"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-xs font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateItem(item.id, { quantity: item.quantity + 1 })}
                      className="p-2 hover:bg-[#F8F5F0] rounded-r-full"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="rounded-full p-2 text-[#777777] hover:bg-red-50 hover:text-red-600"
                    title="Hapus produk"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="h-fit rounded-3xl border border-[#E8DFD3] bg-[#F8F5F0] p-6">
            <h2 className="text-base font-bold text-[#171717]">Ringkasan Belanja</h2>

            <div className="mt-4">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#777777]">
                Voucher Diskon
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  type="text"
                  value={voucherCode}
                  onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                  placeholder="Contoh: FASHORA10"
                  className="w-full rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] px-3 py-2 text-xs uppercase outline-none"
                />
                <button
                  type="button"
                  onClick={handleApplyVoucher}
                  className="rounded-xl bg-[#171717] px-4 py-2 text-xs font-semibold text-[#FFFFFF]"
                >
                  Pakai
                </button>
              </div>
              {voucherMsg && <p className="mt-1.5 text-xs text-[#171717]">{voucherMsg}</p>}
            </div>

            <div className="mt-6 space-y-2.5 border-t border-[#E8DFD3] pt-4 text-sm">
              <div className="flex justify-between text-[#777777]">
                <span>Subtotal Produk</span>
                <span className="font-medium text-[#171717]">
                  {formatRupiah(selectedSubtotal)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Diskon Voucher</span>
                  <span>-{formatRupiah(discount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-[#E8DFD3] pt-3 text-base font-bold text-[#171717]">
                <span>Total Pembayaran</span>
                <span>{formatRupiah(totalPayment)}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={selectedSubtotal <= 0}
              onClick={() =>
                navigate('/customer/checkout', {
                  state: { voucherCode: discount > 0 ? voucherCode : '' },
                })
              }
              className="mt-6 w-full rounded-full bg-[#171717] py-3.5 text-sm font-semibold text-[#FFFFFF] transition hover:bg-[#333333] disabled:opacity-40"
            >
              Lanjut ke Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
