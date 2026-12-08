import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Bell,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Info,
  AlertCircle,
  CheckCheck,
  ExternalLink,
} from 'lucide-react';
import { api } from '../lib/api';
import type { AppNotification } from '../types';
import { useLanguage } from '../context/LanguageContext';
import type { ActiveTab } from './Navbar';

interface NotificationBellProps {
  onSelectTab?: (
    tab: ActiveTab,
    query?: string,
    statusFilter?: 'all' | 'normal' | 'low_stock' | 'out_of_stock',
    adjustmentStatus?: string,
  ) => void;
}

export const NotificationBell: React.FC<NotificationBellProps> = ({ onSelectTab }) => {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  // Fetch unread count for badge
  const fetchUnreadCount = useCallback(async () => {
    try {
      const res = await api.getUnreadNotificationCount();
      setUnreadCount(res.unreadCount);
    } catch {
      // Silently fail polling
    }
  }, []);

  // Fetch notification list
  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.getNotifications(30);
      setNotifications(res.notifications);
      setUnreadCount(res.unreadCount);
    } catch {
      // Silently ignore
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial fetch, 60-second visibility-aware polling, and refresh on tab focus
  useEffect(() => {
    void fetchUnreadCount();
    const interval = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      void fetchUnreadCount();
    }, 60000);
    const onVisibilityChange = () => {
      if (!document.hidden) {
        void fetchUnreadCount();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [fetchUnreadCount]);

  // When opening the dropdown, reload the list
  useEffect(() => {
    if (isOpen) {
      void fetchNotifications();
    }
  }, [isOpen, fetchNotifications]);

  // Close when clicked outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Mark single notification as read
  const handleMarkAsRead = async (notif: AppNotification) => {
    if (!notif.isRead) {
      try {
        await api.markNotificationAsRead(notif.id);
        setNotifications((prev) =>
          prev.map((n) => (n.id === notif.id ? { ...n, isRead: true } : n)),
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      } catch {
        // Ignore
      }
    }

    // Handle deep link navigation with auto-filters
    if (notif.link && onSelectTab) {
      const queryIdx = notif.link.indexOf('?');
      const searchParams = queryIdx >= 0 ? new URLSearchParams(notif.link.slice(queryIdx + 1)) : null;
      const statusParam = searchParams?.get('status') || undefined;

      if (notif.link.includes('requests')) {
        onSelectTab('requests', '', undefined, statusParam || 'pending');
      } else if (notif.link.includes('adjustments')) {
        onSelectTab('adjustments', '', undefined, statusParam || 'all');
      } else if (notif.link.includes('products')) {
        const validStockStatus =
          statusParam === 'out_of_stock' || statusParam === 'low_stock' || statusParam === 'normal'
            ? statusParam
            : 'all';
        onSelectTab('products', '', validStockStatus);
      } else if (notif.link.includes('alerts')) {
        onSelectTab('alerts');
      } else if (notif.link.includes('dashboard')) {
        onSelectTab('dashboard');
      }
      setIsOpen(false);
    }
  };

  // Mark all notifications as read
  const handleMarkAllAsRead = async () => {
    try {
      setMarkingAll(true);
      await api.markAllNotificationsAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      // Ignore
    } finally {
      setMarkingAll(false);
    }
  };

  // Format relative time helper
  const formatTimeAgo = (dateStr: string): string => {
    try {
      const now = new Date();
      const past = new Date(dateStr);
      const diffMs = now.getTime() - past.getTime();
      const diffSec = Math.floor(diffMs / 1000);
      const diffMin = Math.floor(diffSec / 60);
      const diffHour = Math.floor(diffMin / 60);
      const diffDay = Math.floor(diffHour / 24);

      if (diffSec < 60) return t.notifJustNow;
      if (diffMin < 60) return `${diffMin} ${t.notifMinutesAgo}`;
      if (diffHour < 24) return `${diffHour} ${t.notifHoursAgo}`;
      if (diffDay < 7) return `${diffDay} ${t.notifDaysAgo}`;
      return past.toLocaleDateString();
    } catch {
      return dateStr;
    }
  };

  // Render type icon
  const renderIcon = (type: AppNotification['type']) => {
    switch (type) {
      case 'warning':
        return (
          <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 border border-amber-200/70 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </div>
        );
      case 'success':
        return (
          <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200/70 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        );
      case 'reminder':
        return (
          <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 border border-sky-200/70 flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4" />
          </div>
        );
      case 'error':
        return (
          <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 border border-rose-200/70 flex items-center justify-center shrink-0">
            <AlertCircle className="w-4 h-4" />
          </div>
        );
      case 'info':
      case 'update':
      default:
        return (
          <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 border border-blue-200/70 flex items-center justify-center shrink-0">
            <Info className="w-4 h-4" />
          </div>
        );
    }
  };

  const hasUnread = unreadCount > 0;
  const shouldRing = hasUnread && !isOpen;

  return (
    <div className="relative" ref={containerRef}>
      {/* Bell Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        title={t.notifTitle}
        className={`relative p-2 rounded-lg transition-all cursor-pointer ${
          isOpen
            ? 'bg-slate-100 text-sky-600'
            : hasUnread
              ? 'bg-rose-50/90 text-rose-600 ring-1 ring-rose-200/80 hover:bg-rose-100/90 hover:text-rose-700'
              : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
        }`}
        aria-label="Notifications"
      >
        <Bell className={`w-4 h-4 ${shouldRing ? 'animate-bell-ring' : ''}`} />
        {hasUnread && (
          <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4">
            {shouldRing && (
              <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
            )}
            <span className="relative flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-white tabular-nums shadow-sm">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          </span>
        )}
      </button>

      {/* Popover Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-2.5 w-80 sm:w-96 rounded-2xl bg-white border border-slate-200/90 shadow-2xl ring-1 ring-slate-900/5 z-50 overflow-hidden origin-top-right animate-scale-up">
          {/* Header */}
          <div className="px-4 py-3 bg-slate-50/90 border-b border-slate-200/80 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-slate-900">{t.notifTitle}</span>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-sky-100 text-sky-700 border border-sky-200/80 tabular-nums">
                  {unreadCount} {t.notifUnreadBadge}
                </span>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllAsRead}
                disabled={markingAll}
                className="text-xs text-sky-600 hover:text-sky-700 flex items-center gap-1 font-semibold transition-colors disabled:opacity-50 cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                {t.notifMarkAllRead}
              </button>
            )}
          </div>

          {/* List Content */}
          <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-100">
            {loading && notifications.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                {t.loading}
              </div>
            ) : notifications.length === 0 ? (
              <div className="py-10 text-center flex flex-col items-center justify-center text-slate-400">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-2">
                  <Bell className="w-5 h-5" />
                </div>
                <p className="text-xs font-medium text-slate-500">{t.notifEmpty}</p>
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => handleMarkAsRead(notif)}
                  className={`p-3.5 transition-colors cursor-pointer flex items-start gap-3 hover:bg-slate-50 ${
                    !notif.isRead
                      ? 'bg-sky-50/50 border-l-2 border-l-sky-500'
                      : 'bg-white'
                  }`}
                >
                  {renderIcon(notif.type)}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <h4
                        className={`text-xs truncate ${
                          !notif.isRead ? 'font-bold text-slate-900' : 'font-semibold text-slate-700'
                        }`}
                      >
                        {notif.title}
                      </h4>
                      <span className="text-[11px] text-slate-400 shrink-0 tabular-nums">
                        {formatTimeAgo(notif.createdAt)}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-1">
                      {notif.message}
                    </p>

                    {notif.link && (
                      <div className="flex items-center gap-1 text-[11px] font-medium text-sky-600 hover:text-sky-700 mt-1">
                        <span>{t.details}</span>
                        <ExternalLink className="w-3 h-3" />
                      </div>
                    )}
                  </div>

                  {!notif.isRead && (
                    <div className="w-2 h-2 rounded-full bg-sky-500 self-center shrink-0" />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
