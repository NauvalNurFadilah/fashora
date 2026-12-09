import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Trash2 } from 'lucide-react';
import { customerService } from '../../services/customerService';
import type { Review } from '../../types/product';
import { formatDate } from '../../utils/format';

export const ReviewsPage: React.FC = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const load = () => {
    customerService.getMyReviews().then(setReviews);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    await customerService.updateReview(editingId, { rating, comment });
    setEditingId(null);
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-editorial text-2xl font-bold text-[#171717]">Riwayat Ulasan Saya</h1>

      {reviews.length === 0 ? (
        <div className="rounded-2xl border border-[#E8DFD3] bg-[#F8F5F0] py-12 text-center text-sm text-[#777777]">
          Anda belum menulis ulasan produk.
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((r) => (
            <div
              key={r.id}
              className="rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF] p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src={r.product_image || ''}
                    alt=""
                    className="h-14 w-12 rounded-lg object-cover bg-[#F8F5F0]"
                  />
                  <div>
                    <Link
                      to={`/product/${r.product_id}`}
                      className="text-sm font-bold text-[#171717] hover:underline"
                    >
                      {r.product_name}
                    </Link>
                    <p className="text-xs text-[#777777]">{formatDate(r.created_at)}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(r.id);
                      setRating(r.rating);
                      setComment(r.comment);
                    }}
                    className="rounded-full border border-[#E8DFD3] px-3 py-1 text-xs font-semibold"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => customerService.deleteReview(r.id).then(load)}
                    className="rounded-full border border-red-200 p-1.5 text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {editingId === r.id ? (
                <form onSubmit={handleSaveEdit} className="mt-4 space-y-3">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((st) => (
                      <button key={st} type="button" onClick={() => setRating(st)}>
                        <Star
                          className={`h-4 w-4 ${
                            st <= rating ? 'fill-[#171717] text-[#171717]' : 'text-[#777777]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={2}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full rounded-xl border border-[#E8DFD3] p-2.5 text-sm"
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="rounded-full bg-[#171717] px-4 py-1.5 text-xs font-semibold text-[#FFFFFF]"
                    >
                      Simpan
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="rounded-full border border-[#E8DFD3] px-4 py-1.5 text-xs font-semibold"
                    >
                      Batal
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="mt-3 flex gap-1">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-[#171717] text-[#171717]" />
                    ))}
                  </div>
                  <p className="mt-2 text-sm text-[#171717]">{r.comment}</p>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
