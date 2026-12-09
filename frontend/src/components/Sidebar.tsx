import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Boxes,
  CreditCard,
  FolderTree,
  Heart,
  HelpCircle,
  History,
  LayoutDashboard,
  MapPin,
  Package,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Star,
  Tag,
  TicketPercent,
  User,
  Users,
} from 'lucide-react';

interface SidebarProps {
  mode: 'customer' | 'admin';
}

export const Sidebar: React.FC<SidebarProps> = ({ mode }) => {
  const customerItems = [
    { to: '/customer', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/customer/cart', label: 'Keranjang Belanja', icon: ShoppingCart },
    { to: '/customer/orders', label: 'Pesanan Saya', icon: Package },
    { to: '/customer/history', label: 'Riwayat Transaksi', icon: History },
    { to: '/customer/wishlist', label: 'Wishlist Favorit', icon: Heart },
    { to: '/customer/addresses', label: 'Buku Alamat', icon: MapPin },
    { to: '/customer/reviews', label: 'Ulasan Saya', icon: Star },
    { to: '/customer/notifications', label: 'Notifikasi', icon: Bell },
    { to: '/customer/profile', label: 'Profil & Keamanan', icon: User },
    { to: '/customer/help', label: 'Pusat Bantuan', icon: HelpCircle },
  ];

  const adminItems = [
    { to: '/admin', label: 'Overview & Analitik', icon: LayoutDashboard, end: true },
    { to: '/admin/products', label: 'Manajemen Produk', icon: ShoppingBag },
    { to: '/admin/categories', label: 'Kategori Produk', icon: FolderTree },
    { to: '/admin/brands', label: 'Merek / Brand', icon: Tag },
    { to: '/admin/inventory', label: 'Inventori & Stok', icon: Boxes },
    { to: '/admin/orders', label: 'Kelola Pesanan', icon: Package },
    { to: '/admin/payments', label: 'Pembayaran Midtrans', icon: CreditCard },
    { to: '/admin/customers', label: 'Data Pelanggan', icon: Users },
    { to: '/admin/vouchers', label: 'Voucher & Promo', icon: TicketPercent },
    { to: '/admin/reports', label: 'Laporan Penjualan', icon: BarChart3 },
    { to: '/admin/settings', label: 'Pengaturan Toko', icon: Settings },
  ];

  const items = mode === 'admin' ? adminItems : customerItems;

  return (
    <aside className="w-full shrink-0 rounded-2xl border border-[#E8DFD3] bg-[#F8F5F0] p-4 lg:w-64">
      <div className="mb-4 border-b border-[#E8DFD3] pb-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#777777]">
          {mode === 'admin' ? 'Admin Panel' : 'Customer Area'}
        </p>
        <p className="font-editorial text-lg font-bold text-[#171717]">
          FASHORA {mode === 'admin' ? 'Studio' : 'Member'}
        </p>
      </div>

      <nav className="flex flex-row gap-1.5 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-[#171717] text-[#FFFFFF]'
                    : 'text-[#171717] hover:bg-[#E8DFD3]/70'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};
