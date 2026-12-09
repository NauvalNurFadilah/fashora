import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password, rememberMe);
      navigate(user.role === 'admin' ? '/admin' : '/customer');
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } }; message?: string };
      setError(
        axiosErr.response?.data?.message ||
          axiosErr.message ||
          'Email atau password salah'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoLogin = async (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
    setLoading(true);
    try {
      const user = await login(demoEmail, demoPassword, true);
      navigate(user.role === 'admin' ? '/admin' : '/customer');
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } }; message?: string };
      setError(
        axiosErr.response?.data?.message ||
          axiosErr.message ||
          'Gagal login akun demo'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="font-editorial text-2xl font-bold text-[#171717]">
        Masuk ke FASHORA
      </h1>
      <p className="mt-1 text-sm text-[#777777]">
        Selamat datang kembali. Silakan masukkan akun Anda.
      </p>

      {error && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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
            Password
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="mt-1.5 w-full rounded-xl border border-[#E8DFD3] px-4 py-2.5 text-sm outline-none focus:border-[#171717]"
          />
        </div>

        <div className="flex items-center justify-between text-xs">
          <label className="flex items-center gap-2 text-[#777777]">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded border-[#E8DFD3]"
            />
            Remember Me
          </label>
          <Link to="/forgot-password" className="font-medium text-[#171717] hover:underline">
            Lupa Password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-[#171717] py-3 text-sm font-semibold text-[#FFFFFF] transition hover:bg-[#333333] disabled:opacity-50"
        >
          {loading ? 'Memproses...' : 'Masuk'}
        </button>
      </form>

      <div className="mt-6 rounded-2xl bg-[#F8F5F0] p-4 text-xs text-[#777777]">
        <p className="font-semibold text-[#171717]">Akun Demo (Klik untuk langsung masuk):</p>
        <p className="mt-1">Customer: customer@fashora.id / password123</p>
        <p>Admin: admin@fashora.id / password123</p>
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => handleQuickDemoLogin('customer@fashora.id', 'password123')}
            className="flex-1 rounded-full border border-[#171717] bg-[#FFFFFF] py-1.5 text-[11px] font-semibold text-[#171717] hover:bg-[#E8DFD3]"
          >
            Login Customer
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => handleQuickDemoLogin('admin@fashora.id', 'password123')}
            className="flex-1 rounded-full bg-[#171717] py-1.5 text-[11px] font-semibold text-[#FFFFFF] hover:bg-[#333333]"
          >
            Login Admin
          </button>
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-[#777777]">
        Belum punya akun?{' '}
        <Link to="/register" className="font-semibold text-[#171717] hover:underline">
          Daftar Sekarang
        </Link>
      </p>
    </div>
  );
};
