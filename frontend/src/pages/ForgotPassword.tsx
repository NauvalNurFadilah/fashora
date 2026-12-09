import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '../services/authService';

export const ForgotPassword: React.FC = () => {
  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await authService.forgotPassword(email);
      setToken(res.data?.resetToken || '');
      setMessage('Token reset dibuat. Silakan masukkan password baru Anda.');
      setStep('reset');
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setError(axiosErr.response?.data?.message || 'Email tidak ditemukan');
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (newPassword !== confirmPassword) {
      setError('Konfirmasi password baru tidak cocok');
      return;
    }
    try {
      await authService.resetPassword({ email, token, newPassword, confirmPassword });
      setMessage('Password berhasil direset! Silakan login dengan password baru.');
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setError(axiosErr.response?.data?.message || 'Gagal mereset password');
    }
  };

  return (
    <div>
      <h1 className="font-editorial text-2xl font-bold text-[#171717]">
        Reset Password
      </h1>
      <p className="mt-1 text-sm text-[#777777]">
        Masukkan email terdaftar untuk mengatur ulang password Anda.
      </p>

      {error && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {error}
        </div>
      )}
      {message && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-700">
          {message}
        </div>
      )}

      {step === 'request' ? (
        <form onSubmit={handleRequest} className="mt-6 space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
              Email Terdaftar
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
          <button
            type="submit"
            className="w-full rounded-full bg-[#171717] py-3 text-sm font-semibold text-[#FFFFFF] hover:bg-[#333333]"
          >
            Kirim Permintaan Reset
          </button>
        </form>
      ) : (
        <form onSubmit={handleReset} className="mt-6 space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
              Password Baru
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#E8DFD3] px-4 py-2.5 text-sm outline-none focus:border-[#171717]"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
              Konfirmasi Password Baru
            </label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#E8DFD3] px-4 py-2.5 text-sm outline-none focus:border-[#171717]"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-full bg-[#171717] py-3 text-sm font-semibold text-[#FFFFFF] hover:bg-[#333333]"
          >
            Simpan Password Baru
          </button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-[#777777]">
        <Link to="/login" className="font-semibold text-[#171717] hover:underline">
          Kembali ke Login
        </Link>
      </p>
    </div>
  );
};
