import React, { useState } from 'react';
import { HelpCircle, MessageCircle, Send } from 'lucide-react';

const FAQS = [
  {
    q: 'Bagaimana cara berbelanja di FASHORA?',
    a: 'Pilih produk fashion favorit Anda, tentukan ukuran dan warna, klik Tambah ke Keranjang atau Beli Sekarang, lalu lanjutkan ke halaman Checkout untuk memilih kurir dan metode pembayaran Midtrans.',
  },
  {
    q: 'Metode pembayaran apa saja yang didukung?',
    a: 'FASHORA terintegrasi dengan Midtrans Snap yang mendukung QRIS, Virtual Account (BCA, BRI, Mandiri, BNI), E-Wallet (GoPay, ShopeePay, OVO, DANA), serta Kartu Kredit/Debit.',
  },
  {
    q: 'Bagaimana cara melacak pesanan dan nomor resi?',
    a: 'Masuk ke Customer Dashboard > Pesanan Saya. Setelah admin mengirimkan pesanan, nomor resi dan status pengiriman akan muncul secara otomatis.',
  },
  {
    q: 'Bagaimana kebijakan pengembalian barang (Retur)?',
    a: 'Pengembalian barang dapat diajukan maksimal 7 hari setelah pesanan diterima dengan syarat hangtag masih terpasang, belum dicuci, dan menyertakan video unboxing.',
  },
];

export const HelpCenterPage: React.FC = () => {
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([
    { sender: 'cs', text: 'Halo! Selamat datang di Layanan Pelanggan FASHORA. Ada yang bisa kami bantu?' },
  ]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    const userMsg = chatMessage.trim();
    setChatHistory((prev) => [
      ...prev,
      { sender: 'user', text: userMsg },
      {
        sender: 'cs',
        text: 'Terima kasih atas pesan Anda. Tim Customer Service FASHORA akan segera menindaklanjuti atau cek status pesanan langsung di menu Pesanan Saya.',
      },
    ]);
    setChatMessage('');
  };

  return (
    <div className="space-y-8">
      <h1 className="font-editorial text-2xl font-bold text-[#171717]">Pusat Bantuan &amp; FAQ</h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="space-y-4">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#171717]">
            <HelpCircle className="h-4 w-4" />
            Pertanyaan yang Sering Diajukan
          </h2>
          {FAQS.map((item, idx) => (
            <div key={idx} className="rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF] p-5">
              <p className="text-sm font-bold text-[#171717]">{item.q}</p>
              <p className="mt-2 text-xs leading-relaxed text-[#777777]">{item.a}</p>
            </div>
          ))}
        </div>

        <div className="flex h-fit flex-col rounded-2xl border border-[#E8DFD3] bg-[#F8F5F0] p-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#171717]">
            <MessageCircle className="h-4 w-4" />
            Live Chat Customer Service
          </h2>
          <div className="mt-4 h-72 space-y-3 overflow-y-auto rounded-xl bg-[#FFFFFF] p-4">
            {chatHistory.map((m, idx) => (
              <div
                key={idx}
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs ${
                  m.sender === 'user'
                    ? 'ml-auto bg-[#171717] text-[#FFFFFF]'
                    : 'bg-[#F8F5F0] text-[#171717]'
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>
          <form onSubmit={handleSend} className="mt-3 flex gap-2">
            <input
              type="text"
              value={chatMessage}
              onChange={(e) => setChatMessage(e.target.value)}
              placeholder="Tulis pertanyaan Anda..."
              className="flex-1 rounded-full border border-[#E8DFD3] bg-[#FFFFFF] px-4 py-2 text-xs outline-none"
            />
            <button
              type="submit"
              className="rounded-full bg-[#171717] p-2.5 text-[#FFFFFF]"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
