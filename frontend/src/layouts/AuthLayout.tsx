import React from 'react';
import { Link, Outlet } from 'react-router-dom';

export const AuthLayout: React.FC = () => {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8F5F0]">
      <header className="border-b border-[#E8DFD3] bg-[#FFFFFF] px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link
            to="/"
            className="font-editorial text-2xl font-bold tracking-[0.18em] text-[#171717]"
          >
            FASHORA
          </Link>
          <Link to="/shop" className="text-sm font-medium text-[#777777] hover:text-[#171717]">
            Kembali ke Toko &rarr;
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-[#E8DFD3] bg-[#FFFFFF] p-8 shadow-sm">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
