import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  MessageSquare, 
  BarChart3, 
  PieChart, 
  Settings, 
  Bell, 
  ChevronLeft, 
  ChevronRight,
  LogOut,
  Sparkles,
  TrendingUp,
  FileText,
  AlertCircle
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { logout as logoutApi, authStatus$ } from '../../services/api';

interface SidebarItemProps {
  icon: React.ElementType;
  label: string;
  path: string;
  collapsed: boolean;
  active?: boolean;
}

const SidebarItem = ({ icon: Icon, label, path, collapsed, active }: SidebarItemProps) => (
  <Link
    to={path}
    className={cn(
      "flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 group relative",
      active 
        ? "bg-indigo-600/15 text-indigo-500 dark:text-indigo-400 font-bold" 
        : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200"
    )}
  >
    <Icon size={18} className={cn("shrink-0", active ? "text-indigo-500 dark:text-indigo-400" : "group-hover:text-slate-900 dark:group-hover:text-slate-200")} />
    {!collapsed && <span className="text-sm font-semibold truncate">{label}</span>}
    {active && (
      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-indigo-500 rounded-r-full shadow-[2px_0_10px_rgba(99,102,241,0.5)]"></div>
    )}
  </Link>
);

export const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useLanguage();

  const navItems = [
    { icon: LayoutDashboard, label: t('overview'), path: '/' },
    { icon: MessageSquare, label: t('smart_query'), path: '/query' },
    { icon: BarChart3, label: t('analytics'), path: '/analytics' },
    // { icon: FileText, label: t('reports'), path: '/reports' },
    { icon: AlertCircle, label: t('alerts'), path: '/alerts' },
  ];

  const bottomItems = [
    { icon: Bell, label: t('notifications'), path: '/notifications' },
    { icon: Settings, label: t('settings'), path: '/settings' },
  ];

  const handleLogout = async () => {
    try {
      await logoutApi();
    } catch {
      // Even if the API call fails, redirect to login
    }
    authStatus$.next(false);
    navigate('/login', { replace: true });
  };

  return (
    <aside
      className={cn(
        "h-screen bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 flex flex-col transition-all duration-500 ease-in-out relative z-50 shrink-0",
        collapsed ? "w-20" : "w-72",
      )}
    >
      <div className="p-6 flex items-center gap-4 overflow-hidden">
        <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shrink-0 shadow-lg shadow-indigo-500/20">
          <Sparkles size={20} className="text-white" />
        </div>
        {!collapsed && (
          <div className="flex flex-col">
            <span className="font-black text-slate-900 dark:text-slate-50 text-base tracking-tight leading-none uppercase login-brand-name">
              SmartQuery<span>AI</span>
            </span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold tracking-[0.2em] uppercase mt-1">
              Analytics
            </span>
          </div>
        )}
      </div>

      <nav className="flex-1 px-3 py-6 space-y-2 overflow-y-auto custom-scrollbar">
        <div className="px-3 mb-2">
          <p
            className={cn(
              "text-[10px] font-bold text-slate-400 uppercase tracking-widest",
              collapsed ? "text-center" : "",
            )}
          >
            {collapsed ? "..." : t("main_menu")}
          </p>
        </div>
        {navItems.map((item) => (
          <SidebarItem
            key={item.path}
            {...item}
            collapsed={collapsed}
            active={location.pathname === item.path}
          />
        ))}
      </nav>

      <div className="px-3 py-6 border-t border-slate-200 dark:border-slate-800 space-y-2">
        {bottomItems.map((item) => (
          <SidebarItem
            key={item.path}
            {...item}
            collapsed={collapsed}
            active={location.pathname === item.path}
          />
        ))}

        <button
          onClick={handleLogout}
          className={cn(
            "w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-slate-500 dark:text-slate-400 hover:bg-rose-500/10 hover:text-rose-600 transition-all group",
          )}
        >
          <LogOut size={18} className="shrink-0" />
          {!collapsed && (
            <span className="text-sm font-semibold">{t("logout")}</span>
          )}
        </button>
      </div>

      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-24 w-6 h-6 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-400 hover:text-indigo-500 shadow-sm z-50 transition-colors"
      >
        {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>
    </aside>
  );
};
