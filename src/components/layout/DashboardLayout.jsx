import { useState, useMemo, useRef, useEffect } from 'react';
import { Link, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  GraduationCap,
  Menu,
  X,
  LogOut,
  Home,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import NotificationDropdown from '../common/NotificationDropdown';
import { getInitials, getAssetUrl } from '../../utils/formatters';

const MAX_PRIMARY_PILLS = 7;

export default function DashboardLayout({ title, navItems = [] }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const primaryItems = useMemo(() => navItems.slice(0, MAX_PRIMARY_PILLS), [navItems]);
  const overflowItems = useMemo(() => navItems.slice(MAX_PRIMARY_PILLS), [navItems]);

  const isPathMatch = (item) => {
    if (item.end) return location.pathname === item.to;
    return (
      location.pathname === item.to || location.pathname.startsWith(`${item.to}/`)
    );
  };

  const isOverflowActive = useMemo(
    () => overflowItems.some((item) => isPathMatch(item)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [overflowItems, location.pathname]
  );

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreRef.current && !moreRef.current.contains(e.target)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setMoreOpen(false);
    setDrawerOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] text-slate-900 flex flex-col">
      {/* Zentra-Style Minimal Light Top Header with Horizontal Pill Navigation (Image 3) */}
      <header className="sticky top-0 z-30 border-b border-slate-200/75 bg-[#F3F4F6]/90 backdrop-blur-md">
        <div className="mx-auto flex h-[68px] max-w-[1380px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Left: Mobile Menu + Clean Brand Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-xs hover:bg-slate-50 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>

            <Link to="/" className="group flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-xs transition group-hover:scale-105">
                <GraduationCap className="h-4.5 w-4.5" />
              </div>
              <div className="leading-none">
                <span className="block text-[17px] font-bold tracking-tight text-slate-900">
                  learnforge
                </span>
                <span className="hidden xl:block mt-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                  {title}
                </span>
              </div>
            </Link>
          </div>

          {/* Center: Horizontal Pill Navigation Bar (Desktop) */}
          <nav
            className="hidden lg:flex items-center gap-1"
            aria-label={`${title} navigation`}
          >
            {primaryItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `rounded-full px-3.5 py-2 text-[13px] font-medium transition-all duration-150 whitespace-nowrap ${
                    isActive
                      ? 'bg-[#181B20] text-white shadow-sm font-semibold'
                      : 'text-slate-600 hover:bg-white/80 hover:text-slate-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            {overflowItems.length > 0 && (
              <div className="relative" ref={moreRef}>
                <button
                  type="button"
                  onClick={() => setMoreOpen((o) => !o)}
                  className={`inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-[13px] font-medium transition-all duration-150 ${
                    isOverflowActive || moreOpen
                      ? 'bg-[#181B20] text-white shadow-sm font-semibold'
                      : 'text-slate-600 hover:bg-white/80 hover:text-slate-900'
                  }`}
                >
                  More
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition ${moreOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {moreOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-elevated">
                    {overflowItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          end={item.end}
                          className={({ isActive }) =>
                            `flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                              isActive
                                ? 'bg-[#181B20] text-white'
                                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                            }`
                          }
                        >
                          {Icon && <Icon className="h-4 w-4 shrink-0" />}
                          <span className="truncate">{item.label}</span>
                        </NavLink>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </nav>

          {/* Right: Notifications, Home Shortcut, Profile & Logout */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/"
              title="Public Website"
              aria-label="Public Website"
              className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-500 shadow-xs transition hover:border-slate-300 hover:text-slate-900"
            >
              <Home className="h-4 w-4" />
            </Link>

            <NotificationDropdown />

            <div className="flex items-center gap-2 rounded-full border border-slate-200/80 bg-white py-1 pl-1 pr-2 shadow-xs">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#181B20] text-[11px] font-bold text-white">
                {user?.avatar ? (
                  <img
                    src={getAssetUrl(user.avatar)}
                    alt={user.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  getInitials(user?.name)
                )}
              </div>
              <div className="hidden xl:block leading-tight pr-1">
                <p className="text-xs font-semibold text-slate-900 max-w-[110px] truncate">
                  {user?.name}
                </p>
                <p className="text-[10px] font-medium capitalize text-slate-400">
                  {user?.role}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
                className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Light Slide-Over Navigation Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white text-slate-800 shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
              <Link to="/" className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 text-white">
                  <GraduationCap className="h-4.5 w-4.5" />
                </div>
                <div>
                  <span className="block text-base font-bold text-slate-900 leading-none">
                    learnforge
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    {title}
                  </span>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close navigation"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="sidebar-scroll flex-1 space-y-1 overflow-y-auto px-3 py-4">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium transition ${
                        isActive
                          ? 'bg-[#181B20] text-white font-semibold shadow-sm'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`
                    }
                  >
                    {Icon && <Icon className="h-4 w-4 shrink-0" />}
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            <div className="border-t border-slate-100 p-3 space-y-1">
              <Link
                to="/"
                className="flex items-center gap-3 rounded-full px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                <Home className="h-4 w-4 text-slate-400" /> Public Website
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-full px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
              >
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Workspace Area */}
      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-[1380px] animate-fade-up">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
