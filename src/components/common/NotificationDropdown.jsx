import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';
import { formatDateTime } from '../../utils/formatters';

export default function NotificationDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const { user } = useAuth();

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const viewAllLink =
    user?.role === 'admin'
      ? '/admin/notifications'
      : user?.role === 'trainer'
      ? '/trainer'
      : '/student/notifications';

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/90 bg-white text-slate-600 shadow-xs transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
        aria-label="Notifications"
      >
        <Bell className="h-[18px] w-[18px]" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-gradient-to-r from-rose-500 to-red-600 px-1 text-[10px] font-bold text-white ring-2 ring-white shadow-sm">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2.5 w-80 sm:w-96 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xl animate-fade-up">
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/60 px-4 py-3.5">
            <span className="text-sm font-extrabold text-slate-900">
              Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}
            </span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-brand-600 transition hover:bg-brand-50 hover:text-brand-700"
              >
                <CheckCheck className="h-3.5 w-3.5" /> Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
            {notifications.length === 0 ? (
              <div className="px-4 py-10 text-center text-sm text-slate-500">
                You are all caught up!
              </div>
            ) : (
              notifications.slice(0, 8).map((n) => (
                <div
                  key={n._id}
                  onClick={() => {
                    if (!n.isRead) markAsRead(n._id);
                    setOpen(false);
                  }}
                  className={`cursor-pointer px-4 py-3.5 transition hover:bg-slate-50 ${
                    !n.isRead ? 'bg-brand-50/40' : ''
                  }`}
                >
                  {n.link ? (
                    <Link to={n.link} className="block">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold text-slate-900">{n.title}</p>
                        {!n.isRead && (
                          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-600" />
                        )}
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600 line-clamp-2">
                        {n.message}
                      </p>
                      <p className="mt-1.5 text-[11px] font-medium text-slate-400">
                        {formatDateTime(n.createdAt)}
                      </p>
                    </Link>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold text-slate-900">{n.title}</p>
                        {!n.isRead && (
                          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-600" />
                        )}
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600 line-clamp-2">
                        {n.message}
                      </p>
                      <p className="mt-1.5 text-[11px] font-medium text-slate-400">
                        {formatDateTime(n.createdAt)}
                      </p>
                    </>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="border-t border-slate-100 bg-slate-50/50 px-4 py-2.5 text-center">
            <Link
              to={viewAllLink}
              onClick={() => setOpen(false)}
              className="text-xs font-bold text-brand-600 hover:text-brand-700"
            >
              View all notifications &rarr;
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
