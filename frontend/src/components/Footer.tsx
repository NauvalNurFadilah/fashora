import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { productService } from '../services/productService';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      const res = await productService.subscribeNewsletter(email.trim());
      setStatusMsg(res.message || 'Berhasil berlangganan newsletter!');
      setEmail('');
    } catch {
      setStatusMsg('Gagal mendaftar newsletter. Pastikan email valid.');
    }
  };

  return (
    <footer className="border-t border-[#E8DFD3] bg-[#171717] text-[#F8F5F0] no-print">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <h3 className="font-editorial text-2xl font-bold tracking-[0.2em] text-[#FFFFFF]">
              FASHORA
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-[#E8DFD3]/80">
              Platform e-commerce fashion modern minimalis dengan koleksi pilihan pakaian, celana, sepatu, topi, jaket, dan aksesoris premium untuk pria maupun wanita.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-[#E8DFD3]">
              Kategori Utama
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F8F5F0]/80">
              <li><Link to="/shop?category=baju" className="hover:text-[#FFFFFF]">Baju &amp; Atasan</Link></li>
              <li><Link to="/shop?category=celana" className="hover:text-[#FFFFFF]">Celana &amp; Denim</Link></li>
              <li><Link to="/shop?category=sepatu" className="hover:text-[#FFFFFF]">Sepatu &amp; Sneakers</Link></li>
              <li><Link to="/shop?category=jaket" className="hover:text-[#FFFFFF]">Jaket &amp; Outerwear</Link></li>
              <li><Link to="/shop?category=topi" className="hover:text-[#FFFFFF]">Topi &amp; Aksesoris</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-[#E8DFD3]">
              Layanan Pelanggan
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F8F5F0]/80">
              <li><Link to="/customer" className="hover:text-[#FFFFFF]">Akun Saya</Link></li>
              <li><Link to="/customer/orders" className="hover:text-[#FFFFFF]">Lacak Pesanan</Link></li>
              <li><Link to="/customer/help" className="hover:text-[#FFFFFF]">Pusat Bantuan &amp; FAQ</Link></li>
              <li><Link to="/customer/help" className="hover:text-[#FFFFFF]">Panduan Pembayaran Midtrans</Link></li>
              <li><Link to="/customer/help" className="hover:text-[#FFFFFF]">Kebijakan Pengembalian</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-[#E8DFD3]">
              Newsletter Eksklusif
            </h4>
            <p className="mt-4 text-sm text-[#F8F5F0]/80">
              Dapatkan info rilis koleksi baru, flash sale, dan kode promo langsung ke email Anda.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 flex flex-col gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@anda.com"
                className="rounded-lg border border-[#777777]/40 bg-[#FFFFFF]/10 px-3.5 py-2.5 text-sm text-[#FFFFFF] placeholder-[#E8DFD3]/50 outline-none focus:border-[#E8DFD3]"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#E8DFD3] px-4 py-2.5 text-sm font-semibold text-[#171717] transition hover:bg-[#F8F5F0]"
              >
                Berlangganan
              </button>
            </form>
            {statusMsg && <p className="mt-2 text-xs text-[#E8DFD3]">{statusMsg}</p>}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#777777]/30 pt-8 text-xs text-[#E8DFD3]/70 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} FASHORA. All rights reserved.</p>
          <p>Pembayaran Aman via Midtrans (QRIS, Virtual Account, E-Wallet, Kartu Kredit)</p>
        </div>
      </div>
    </footer>
  );
};
