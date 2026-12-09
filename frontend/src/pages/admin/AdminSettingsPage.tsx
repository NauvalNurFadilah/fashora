import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';

export const AdminSettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<Record<string, string>>({
    store_name: 'FASHORA',
    store_tagline: 'Modern Minimalist Fashion E-Commerce',
    support_email: 'support@fashora.id',
    support_phone: '+62 812-0000-0001',
    store_address: '',
    free_shipping_threshold: '500000',
    midtrans_mode: 'sandbox',
  });
  const [saved, setSaved] = useState('');

  useEffect(() => {
    adminService.getSettings().then((data) => {
      if (Object.keys(data).length > 0) setSettings((prev) => ({ ...prev, ...data }));
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminService.updateSettings(settings);
    setSaved('Pengaturan toko dan pembayaran berhasil disimpan');
    setTimeout(() => setSaved(''), 3000);
  };

  return (
    <div className="space-y-6">
      <h1 className="font-editorial text-2xl font-bold text-[#171717]">Pengaturan Toko &amp; Sistem</h1>

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-[#E8DFD3] bg-[#FFFFFF] p-6 space-y-4"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-[#777777]">Nama Toko</label>
            <input
              type="text"
              value={settings.store_name || ''}
              onChange={(e) => setSettings({ ...settings, store_name: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E8DFD3] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#777777]">Tagline Website</label>
            <input
              type="text"
              value={settings.store_tagline || ''}
              onChange={(e) => setSettings({ ...settings, store_tagline: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E8DFD3] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#777777]">Email Support</label>
            <input
              type="email"
              value={settings.support_email || ''}
              onChange={(e) => setSettings({ ...settings, support_email: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E8DFD3] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#777777]">Telepon Support</label>
            <input
              type="text"
              value={settings.support_phone || ''}
              onChange={(e) => setSettings({ ...settings, support_phone: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E8DFD3] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#777777]">Minimal Gratis Ongkir (Rp)</label>
            <input
              type="number"
              value={settings.free_shipping_threshold || '500000'}
              onChange={(e) =>
                setSettings({ ...settings, free_shipping_threshold: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-[#E8DFD3] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#777777]">Mode Midtrans</label>
            <select
              value={settings.midtrans_mode || 'sandbox'}
              onChange={(e) => setSettings({ ...settings, midtrans_mode: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E8DFD3] px-3.5 py-2.5 text-sm"
            >
              <option value="sandbox">Sandbox (Testing)</option>
              <option value="production">Production</option>
            </select>
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-[#777777]">Alamat Toko</label>
          <textarea
            rows={2}
            value={settings.store_address || ''}
            onChange={(e) => setSettings({ ...settings, store_address: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#E8DFD3] px-3.5 py-2.5 text-sm"
          />
        </div>

        {saved && <p className="text-xs font-medium text-emerald-700">{saved}</p>}

        <button
          type="submit"
          className="rounded-full bg-[#171717] px-6 py-2.5 text-sm font-semibold text-[#FFFFFF]"
        >
          Simpan Pengaturan
        </button>
      </form>
    </div>
  );
};
