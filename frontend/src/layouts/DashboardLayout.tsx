import React from 'react';
import { Outlet } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';

interface DashboardLayoutProps {
  mode: 'customer' | 'admin';
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ mode }) => {
  return (
    <div className="flex min-h-screen flex-col bg-[#FFFFFF]">
      <Navbar />
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 lg:flex-row lg:px-8">
        <div className="no-print">
          <Sidebar mode={mode} />
        </div>
        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
      <Footer />
    </div>
  );
};
