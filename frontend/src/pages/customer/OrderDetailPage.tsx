import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Printer, Star, Truck } from 'lucide-react';
import { customerService } from '../../services/customerService';
import { orderService } from '../../services/orderService';
import type { Order } from '../../types/order';
import { formatDateTime, formatRupiah, ORDER_STATUS_LABELS } from '../../utils/format';

export const OrderDetailPage: React.FC = () => {
  const { id } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviewProductId, setReviewProductId] = useState<number | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewMsg, setReviewMsg] = useState('');

  useEffect(() => {
    if (!id) return;
    orderService
      .getOrderDetail(id)
      .then(setOrder)
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewProductId || !order) return;
    await customerService.createReview({
      product_id: reviewProductId,
      order_id: order.id,
      rating,
      comment,
    });
    setReviewMsg('Terima kasih! Ulasan Anda berhasil dikirim.');
    setReviewProductId(null);
    setComment('');
  };

  if (loading) return <div className="py-12 text-sm text-[#777777]">Memuat detail pesanan...</div>;
  if (!order) return <div className="py-12 text-sm">Pesanan tidak ditemukan.</div>;

  const steps = ['unpaid', 'processing', 'shipped', 'completed'];
  const currentStepIdx = steps.indexOf(order.status);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <div>
          <Link to="/customer/orders" className="text-xs text-[#777777] hover:underline">
            &larr; Kembali ke Pesanan Saya
          </Link>
          <h1 className="font-editorial mt-1 text-2xl font-bold text-[#171717]">
            Detail Pesanan {order.order_number}
          </h1>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-full border border-[#E8DFD3] px-4 py-2 text-xs font-semibold text-[#171717] hover:bg-[#F8F5F0]"
          >
            <Printer className="h-4 w-4" />
            Download / Cetak Invoice
          </button>
          {order.status === 'unpaid' && (
            <Link
              to={`/customer/payment/${order.id}`}
              className="rounded-full bg-[#171717] px-5 py-2 text-xs font-semibold text-[#FFFFFF]"
            >
              Bayar Sekarang
            </Link>
          )}
        </div>
      </div>

      {/* Tracking Timeline */}
      {order.status !== 'cancelled' && (
        <div className="rounded-2xl border border-[#E8DFD3] bg-[#F8F5F0] p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[#171717]">
              <Truck className="h-4 w-4" />
              Tracking Pengiriman ({order.courier} - {order.shipping_service})
            </h2>
            {order.tracking_number && (
              <span className="rounded-full bg-[#171717] px-3 py-1 text-xs font-semibold text-[#FFFFFF]">
                No. Resi: {order.tracking_number}
              </span>
            )}
          </div>
          <div className="mt-5 grid grid-cols-4 gap-2">
            {steps.map((st, idx) => (
              <div key={st} className="text-center">
                <div
                  className={`mx-auto h-2 w-full rounded-full ${
                    idx <= currentStepIdx ? 'bg-[#171717]' : 'bg-[#E8DFD3]'
                  }`}
                />
                <p className="mt-2 text-xs font-medium text-[#171717]">
                  {ORDER_STATUS_LABELS[st]}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Printable Invoice Body */}
      <div className="rounded-3xl border border-[#E8DFD3] bg-[#FFFFFF] p-6 space-y-6">
        <div className="flex flex-wrap justify-between gap-4 border-b border-[#E8DFD3] pb-4">
          <div>
            <p className="font-editorial text-xl font-bold tracking-widest text-[#171717]">
              FASHORA INVOICE
            </p>
            <p className="text-xs text-[#777777]">Tanggal: {formatDateTime(order.created_at)}</p>
          </div>
          <div className="text-right text-xs">
            <p className="font-semibold text-[#171717]">Penerima: {order.recipient_name}</p>
            <p className="text-[#777777]">{order.recipient_phone}</p>
            <p className="max-w-xs text-[#777777]">{order.shipping_address}</p>
          </div>
        </div>

        <div className="divide-y divide-[#E8DFD3]">
          {(order.items || []).map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-4 py-3">
              <div className="flex items-center gap-3">
                <img
                  src={item.product_image || ''}
                  alt=""
                  className="h-14 w-12 rounded-lg object-cover bg-[#F8F5F0]"
                />
                <div>
                  <p className="text-sm font-semibold text-[#171717]">{item.product_name}</p>
                  <p className="text-xs text-[#777777]">
                    {item.size} / {item.color} &bull; {item.quantity} &times; {formatRupiah(item.price)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-[#171717]">
                  {formatRupiah(item.subtotal)}
                </span>
                {order.status === 'completed' && item.product_id && (
                  <button
                    type="button"
                    onClick={() => setReviewProductId(item.product_id)}
                    className="no-print rounded-full border border-[#171717] px-3 py-1 text-xs font-semibold text-[#171717]"
                  >
                    Beri Ulasan
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-1.5 border-t border-[#E8DFD3] pt-4 text-sm">
          <div className="flex justify-between text-[#777777]">
            <span>Subtotal</span>
            <span>{formatRupiah(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-[#777777]">
            <span>Ongkos Kirim</span>
            <span>{formatRupiah(order.shipping_cost)}</span>
          </div>
          {order.discount_amount > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Diskon ({order.voucher_code})</span>
              <span>-{formatRupiah(order.discount_amount)}</span>
            </div>
          )}
          <div className="flex justify-between pt-2 text-base font-bold text-[#171717]">
            <span>Total</span>
            <span>{formatRupiah(order.total_amount)}</span>
          </div>
        </div>
      </div>

      {reviewMsg && (
        <div className="rounded-xl bg-emerald-50 p-3 text-xs font-medium text-emerald-700">
          {reviewMsg}
        </div>
      )}

      {reviewProductId && (
        <form
          onSubmit={handleSubmitReview}
          className="rounded-2xl border border-[#E8DFD3] bg-[#F8F5F0] p-5 space-y-3 no-print"
        >
          <h3 className="text-sm font-bold text-[#171717]">Tulis Ulasan Produk</h3>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className="p-1"
              >
                <Star
                  className={`h-5 w-5 ${
                    star <= rating ? 'fill-[#171717] text-[#171717]' : 'text-[#777777]'
                  }`}
                />
              </button>
            ))}
          </div>
          <textarea
            required
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Bagaimana kualitas bahan dan ukurannya?"
            className="w-full rounded-xl border border-[#E8DFD3] bg-[#FFFFFF] p-3 text-sm"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-full bg-[#171717] px-5 py-2 text-xs font-semibold text-[#FFFFFF]"
            >
              Kirim Ulasan
            </button>
            <button
              type="button"
              onClick={() => setReviewProductId(null)}
              className="rounded-full border border-[#E8DFD3] px-5 py-2 text-xs font-semibold text-[#171717]"
            >
              Batal
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
