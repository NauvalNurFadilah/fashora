import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { customerService } from '../../services/customerService';
import type { NotificationItem } from '../../types/user';
import { formatDateTime } from '../../utils/format';

export const NotificationsPage: React.FC = () => {
  const [items, setItems] = useState<NotificationItem[]>([]);

  const load = () => {
    customerService.getNotifications().then((res) => setItems(res.items));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-editorial text-2xl font-bold text-[#171717]">Notifikasi</h1>
        <button
          type="button"
          onClick={() => customerService.markAllNotificationsRead().then(load)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#E8DFD3] px-4 py-1.5 text-xs font-semibold text-[#171717] hover:bg-[#F8F5F0]"
        >
          <CheckCheck className="h-4 w-4" />
          Tandai Semua Dibaca
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-[#E8DFD3] bg-[#F8F5F0] py-12 text-center text-sm text-[#777777]">
          Belum ada notifikasi.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div
              key={n.id}
              onClick={() => customerService.markNotificationRead(n.id).then(load)}
              className={`cursor-pointer rounded-2xl border p-4 transition ${
                n.is_read
                  ? 'border-[#E8DFD3] bg-[#FFFFFF]'
                  : 'border-[#171717] bg-[#F8F5F0]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <Bell className="mt-0.5 h-4 w-4 shrink-0 text-[#171717]" />
                  <div>
                    <p className="text-sm font-bold text-[#171717]">{n.title}</p>
                    <p className="mt-1 text-xs text-[#777777]">{n.message}</p>
                    {n.link && (
                      <Link
                        to={n.link}
                        className="mt-2 inline-block text-xs font-semibold text-[#171717] underline"
                      >
                        Lihat Detail &rarr;
                      </Link>
                    )}
                  </div>
                </div>
                <span className="shrink-0 text-[11px] text-[#777777]">
                  {formatDateTime(n.created_at)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
