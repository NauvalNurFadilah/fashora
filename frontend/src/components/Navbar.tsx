import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  Heart,
  LogOut,
  Menu,
  Search,
  ShoppingBag,
  ShieldCheck,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../hooks/useAuth';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setMobileOpen(false);
    }
  };

  const navLinks = [
    { label: 'Beranda', to: '/' },
    { label: 'Semua Produk', to: '/shop' },
    { label: 'Baju', to: '/shop?category=baju' },
    { label: 'Celana', to: '/shop?category=celana' },
    { label: 'Sepatu', to: '/shop?category=sepatu' },
    { label: 'Jaket', to: '/shop?category=jaket' },
    { label: 'Topi & Aksesoris', to: '/shop?category=topi' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#E8DFD3] bg-[#FFFFFF]/95 backdrop-blur-md no-print">
      <div className="bg-[#171717] px-4 py-1.5 text-center text-xs tracking-wider text-[#F8F5F0]">
        GRATIS ONGKIR MIN. BELANJA RP500.000 &bull; GUNAKAN KODE <span className="font-semibold text-[#E8DFD3]">FASHORA10</span> UNTUK DISKON 10%
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-lg p-2 text-[#171717] hover:bg-[#F8F5F0] lg:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link to="/" className="flex items-center gap-2">
            <span className="font-editorial text-2xl font-bold tracking-[0.18em] text-[#171717]">
              FASHORA
            </span>
          </Link>
        </div>

        <nav className="hidden items-center gap-6 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="text-sm font-medium text-[#171717] transition hover:text-[#777777]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setSearchOpen(!searchOpen)}
            className="rounded-full p-2 text-[#171717] transition hover:bg-[#F8F5F0]"
            aria-label="Cari produk"
          >
            <Search className="h-5 w-5" />
          </button>

          {isAuthenticated && (
            <>
              <Link
                to="/customer/wishlist"
                className="hidden rounded-full p-2 text-[#171717] transition hover:bg-[#F8F5F0] sm:inline-flex"
                title="Wishlist"
              >
                <Heart className="h-5 w-5" />
              </Link>
              <Link
                to="/customer/notifications"
                className="hidden rounded-full p-2 text-[#171717] transition hover:bg-[#F8F5F0] sm:inline-flex"
                title="Notifikasi"
              >
                <Bell className="h-5 w-5" />
              </Link>
            </>
          )}

          <Link
            to="/customer/cart"
            className="relative rounded-full p-2 text-[#171717] transition hover:bg-[#F8F5F0]"
            title="Keranjang"
          >
            <ShoppingBag className="h-5 w-5" />
            {totalItems > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#171717] px-1 text-[10px] font-semibold text-[#FFFFFF]">
                {totalItems}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="flex items-center gap-2 border-l border-[#E8DFD3] pl-3">
              {isAdmin && (
                <Link
                  to="/admin"
                  className="hidden items-center gap-1 rounded-full bg-[#E8DFD3] px-3 py-1.5 text-xs font-semibold text-[#171717] transition hover:bg-[#171717] hover:text-[#FFFFFF] sm:inline-flex"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin
                </Link>
              )}
              <Link
                to="/customer"
                className="flex items-center gap-2 rounded-full bg-[#F8F5F0] px-3 py-1.5 text-xs font-medium text-[#171717] transition hover:bg-[#E8DFD3]"
              >
                <UserIcon className="h-4 w-4" />
                <span className="hidden max-w-[100px] truncate sm:inline">
                  {user?.name}
                </span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="rounded-full p-2 text-[#777777] transition hover:bg-[#F8F5F0] hover:text-[#171717]"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 border-l border-[#E8DFD3] pl-3">
              <Link
                to="/login"
                className="rounded-full px-3.5 py-1.5 text-sm font-medium text-[#171717] transition hover:bg-[#F8F5F0]"
              >
                Masuk
              </Link>
              <Link
                to="/register"
                className="hidden rounded-full bg-[#171717] px-4 py-1.5 text-sm font-medium text-[#FFFFFF] transition hover:bg-[#333333] sm:inline-flex"
              >
                Daftar
              </Link>
            </div>
          )}
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-[#E8DFD3] bg-[#F8F5F0] px-4 py-3">
          <form onSubmit={handleSearch} className="mx-auto flex max-w-2xl gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kaos, kemeja linen, sneakers, jaket bomber..."
              className="w-full rounded-full border border-[#E8DFD3] bg-[#FFFFFF] px-4 py-2 text-sm text-[#171717] outline-none focus:border-[#171717]"
              autoFocus
            />
            <button
              type="submit"
              className="rounded-full bg-[#171717] px-6 py-2 text-sm font-medium text-[#FFFFFF] hover:bg-[#333333]"
            >
              Cari
            </button>
          </form>
        </div>
      )}

      {mobileOpen && (
        <div className="border-t border-[#E8DFD3] bg-[#FFFFFF] px-4 py-4 lg:hidden">
          <div className="flex flex-col space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#171717] hover:bg-[#F8F5F0]"
              >
                {link.label}
              </Link>
            ))}
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg bg-[#E8DFD3] px-3 py-2 text-sm font-semibold text-[#171717]"
              >
                Admin Dashboard
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
