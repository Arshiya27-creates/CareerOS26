import React from 'react';
import { Bell, CheckCheck, X } from 'lucide-react';
import type { NavPage, NotificationItem } from '../types';

interface NotificationPopoverProps {
  isOpen: boolean;
  remindersEnabled: boolean;
  notifications: NotificationItem[];
  onClose: () => void;
  onMarkAllRead: () => void;
  onClickNotification: (notif: NotificationItem) => void;
}

export const NotificationPopover: React.FC<NotificationPopoverProps> = ({
  isOpen,
  remindersEnabled,
  notifications,
  onClose,
  onMarkAllRead,
  onClickNotification,
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-label="In-app notifications"
      className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-3xl border border-[#E0E7FF] shadow-xl z-40 overflow-hidden"
    >
      <div className="px-4 py-3 bg-[#F8FAFF] border-b border-[#EEF2FF] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-[#4F46E5]" />
          <h3 className="text-sm font-bold text-[#1E1B4B]">Notifications</h3>
        </div>
        <div className="flex items-center gap-1">
          {notifications.some((n) => !n.read) && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold text-[#4F46E5] hover:bg-[#EEF2FF]"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              Mark read
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notifications"
            className="p-1.5 rounded-full text-[#64748B] hover:bg-[#EEF2FF]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {!remindersEnabled && (
        <div className="px-4 py-2.5 bg-[#FFFBEB] border-b border-[#FDE68A] text-xs text-[#92400E]">
          In-app reminders are paused in Settings. Re-enable them anytime to receive deadline alerts.
        </div>
      )}

      <div className="max-h-80 overflow-y-auto divide-y divide-[#EEF2FF]">
        {notifications.length === 0 ? (
          <div className="p-6 text-center space-y-1.5">
            <p className="text-sm font-semibold text-[#1E1B4B]">All caught up</p>
            <p className="text-xs text-[#64748B]">
              Notifications appear here when you earn achievements or bookmark upcoming opportunity deadlines.
            </p>
          </div>
        ) : (
          notifications.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => {
                onClickNotification(n);
                onClose();
              }}
              className={`w-full text-left px-4 py-3 hover:bg-[#F8FAFF] transition-colors ${
                n.read ? 'bg-white' : 'bg-[#F5F7FF]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#1E1B4B]">{n.title}</span>
                {!n.read && (
                  <span className="text-[10px] font-semibold text-[#4F46E5] shrink-0">New</span>
                )}
              </div>
              <p className="text-xs text-[#475569] mt-0.5 leading-snug">{n.body}</p>
              <p className="text-[10px] text-[#94A3B8] mt-1">
                {new Date(n.timestampISO).toLocaleString([], {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </button>
          ))
        )}
      </div>
    </div>
  );
};
