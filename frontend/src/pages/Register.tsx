import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export const Register: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Konfirmasi password tidak cocok');
      return;
    }
    if (!agreeTerms) {
      setError('Anda wajib menyetujui syarat dan ketentuan');
      return;
    }

    setLoading(true);
    try {
      await register({ name, email, phone, password, confirmPassword, agreeTerms });
      navigate('/customer');
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } }; message?: string };
      setError(
        axiosErr.response?.data?.message ||
          axiosErr.message ||
          'Gagal mendaftar'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="font-editorial text-2xl font-bold text-[#171717]">
        Buat Akun FASHORA
      </h1>
      <p className="mt-1 text-sm text-[#777777]">
        Nikmati kemudahan belanja fashion dan promo eksklusif member.
      </p>

      {error && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
            Nama Lengkap
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nayla Putri"
            className="mt-1.5 w-full rounded-xl border border-[#E8DFD3] px-4 py-2.5 text-sm outline-none focus:border-[#171717]"
          />
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
            Email
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
            className="mt-1.5 w-full rounded-xl border border-[#E8DFD3] px-4 py-2.5 text-sm outline-none focus:border-[#171717]"
          />
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
            Nomor Telepon
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="081234567890"
            className="mt-1.5 w-full rounded-xl border border-[#E8DFD3] px-4 py-2.5 text-sm outline-none focus:border-[#171717]"
          />
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
            Password
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimal 6 karakter"
            className="mt-1.5 w-full rounded-xl border border-[#E8DFD3] px-4 py-2.5 text-sm outline-none focus:border-[#171717]"
          />
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
            Konfirmasi Password
          </label>
          <input
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Ulangi password"
            className="mt-1.5 w-full rounded-xl border border-[#E8DFD3] px-4 py-2.5 text-sm outline-none focus:border-[#171717]"
          />
        </div>

        <label className="flex items-start gap-2 text-xs text-[#777777]">
          <input
            type="checkbox"
            checked={agreeTerms}
            onChange={(e) => setAgreeTerms(e.target.checked)}
            className="mt-0.5 rounded border-[#E8DFD3]"
          />
          <span>
            Saya menyetujui Syarat &amp; Ketentuan serta Kebijakan Privasi FASHORA.
          </span>
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-[#171717] py-3 text-sm font-semibold text-[#FFFFFF] transition hover:bg-[#333333] disabled:opacity-50"
        >
          {loading ? 'Mendaftarkan...' : 'Daftar Akun'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[#777777]">
        Sudah punya akun?{' '}
        <Link to="/login" className="font-semibold text-[#171717] hover:underline">
          Masuk
        </Link>
      </p>
    </div>
  );
};
