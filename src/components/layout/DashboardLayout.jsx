import { useState, useMemo } from 'react';
import { Link, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  GraduationCap,
  Menu,
  X,
  LogOut,
  Home,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import NotificationDropdown from '../common/NotificationDropdown';
import { getInitials, getAssetUrl } from '../../utils/formatters';

export default function DashboardLayout({ title, navItems = [] }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const activeNavItem = useMemo(() => {
    const exact = navItems.find((item) => item.to === location.pathname);
    if (exact) return exact;
    const matched = [...navItems]
      .sort((a, b) => b.to.length - a.to.length)
      .find((item) => !item.end && location.pathname.startsWith(`${item.to}/`));
    return matched || navItems[0] || null;
  }, [navItems, location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const renderLinks = (onClickItem) => (
    <nav className="sidebar-scroll flex-1 space-y-1 overflow-y-auto px-3.5 py-4">
      <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
        Navigation
      </p>
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onClickItem}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] font-semibold transition-all duration-150 ${
                isActive
                  ? 'bg-gradient-to-r from-brand-600 to-indigo-600 text-white shadow-md shadow-brand-600/25 ring-1 ring-inset ring-white/15'
                  : 'text-slate-400 hover:bg-white/[0.06] hover:text-slate-100'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {Icon && (
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 transition ${
                      isActive ? 'text-white' : 'text-slate-400 group-hover:text-brand-300'
                    }`}
                  />
                )}
                <span className="truncate">{item.label}</span>
                {isActive && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white/90" />
                )}
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  const renderSidebarFooter = (onClickItem) => (
    <div className="border-t border-white/[0.08] p-3.5 space-y-1.5 bg-slate-950/40">
      <Link
        to="/"
        onClick={onClickItem}
        className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-400 transition hover:bg-white/[0.06] hover:text-white"
      >
        <Home className="h-4 w-4 text-slate-500" /> Public Website
      </Link>
      <button
        type="button"
        onClick={handleLogout}
        className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-semibold text-rose-400 transition hover:bg-rose-500/10 hover:text-rose-300"
      >
        <LogOut className="h-4 w-4" /> Sign out
      </button>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F6F8FC]">
      {/* Desktop Executive Dark Sidebar */}
      <aside className="hidden lg:flex lg:w-[264px] lg:flex-col lg:fixed lg:inset-y-0 bg-[#0B1120] text-slate-200 border-r border-slate-800/80 shadow-xl">
        {/* Top subtle glow */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-brand-600/15 to-transparent" />

        <div className="relative flex h-16 items-center gap-3 border-b border-white/[0.08] px-5">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-indigo-600 text-white shadow-lg shadow-brand-600/30 ring-1 ring-white/20 transition group-hover:scale-105">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-[15px] font-extrabold tracking-tight text-white leading-none">
                LearnForge
              </span>
              <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.14em] text-brand-300">
                <Sparkles className="h-2.5 w-2.5" /> {title}
              </span>
            </div>
          </Link>
        </div>

        {renderLinks()}
        {renderSidebarFooter()}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-[#0B1120] text-slate-200 shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-white/[0.08] px-5">
              <Link
                to="/"
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-2.5"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-indigo-600 text-white shadow-md">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div>
                  <span className="block text-base font-extrabold text-white leading-none">
                    LearnForge
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand-300">
                    {title}
                  </span>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                aria-label="Close sidebar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {renderLinks(() => setSidebarOpen(false))}
            {renderSidebarFooter(() => setSidebarOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Workspace Area */}
      <div className="flex flex-1 flex-col lg:pl-[264px] min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/75 bg-white/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 shadow-xs hover:bg-slate-50 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 min-w-0">
              <span className="hidden sm:inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                {title}
              </span>
              {activeNavItem && (
                <>
                  <ChevronRight className="hidden sm:block h-4 w-4 shrink-0 text-slate-300" />
                  <h1 className="truncate text-sm font-extrabold tracking-tight text-slate-900 sm:text-base">
                    {activeNavItem.label}
                  </h1>
                </>
              )}
              {!activeNavItem && (
                <h1 className="truncate text-base font-extrabold text-slate-900">{title}</h1>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <NotificationDropdown />
            <div className="flex items-center gap-2.5 rounded-full border border-slate-200/80 bg-slate-50/70 py-1 pl-1 pr-3 transition hover:border-slate-300 hover:bg-white">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-brand-500 to-indigo-600 text-xs font-bold text-white shadow-xs">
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
              <div className="hidden sm:block leading-tight">
                <p className="text-xs font-bold text-slate-900">{user?.name}</p>
                <p className="text-[11px] font-medium capitalize text-slate-500">
                  {user?.role}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="relative flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
          <div className="mx-auto max-w-7xl animate-fade-up">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
