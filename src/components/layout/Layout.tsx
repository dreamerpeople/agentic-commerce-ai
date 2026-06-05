import React from 'react';
import { Sidebar } from './Sidebar';
import { Search, Bell, Command, Globe, ChevronDown, Moon, Sun } from 'lucide-react';
import { CommandPalette } from '../ui/CommandPalette';
import { GlobalAiDrawer } from '../ai/GlobalAiDrawer';
import { cn } from '../../lib/utils';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';

interface LayoutProps {
  children: React.ReactNode;
  noScroll?: boolean;
}

export const Layout = ({ children, noScroll }: LayoutProps) => {
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans selection:bg-indigo-500/30 overflow-hidden">
      <CommandPalette />
      <GlobalAiDrawer />
      <Sidebar />
      
      <main className="flex-1 flex flex-col min-w-0 h-screen relative">
        {/* Top Header */}
        <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between px-6 shrink-0 z-40">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative max-w-lg w-full group">
              <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                <Search size={16} />
              </div>
              <input 
                type="text" 
                placeholder={t('search_placeholder')} 
                readOnly
                onClick={() => window.dispatchEvent(new CustomEvent('open-command-palette'))}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-slate-500 cursor-pointer"
              />
              <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                <kbd className="hidden sm:flex items-center gap-1 px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-500 font-medium">
                  <Command size={10} />
                  <span>K</span>
                </kbd>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <button 
              onClick={() => toggleTheme()}
              className={cn(
                "p-2 rounded-xl border transition-all shadow-sm flex items-center justify-center",
                theme === 'light' 
                  ? "bg-white border-slate-200 text-amber-500 shadow-amber-500/10" 
                  : "bg-slate-900 border-slate-800 text-indigo-400 shadow-indigo-500/10"
              )}
              title={theme === 'light' ? "Switch to Dark Mode" : "Switch to Light Mode"}
            >
              {theme === 'light' ? <Sun size={18} fill="currentColor" fillOpacity={0.2} /> : <Moon size={18} fill="currentColor" fillOpacity={0.2} />}
            </button>

            {/* Language Toggle */}
            {/* <button 
              onClick={() => setLanguage(language === 'EN' ? 'BN' : 'EN')}
              className="flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all group shadow-sm"
            >
              <Globe size={16} className="text-slate-500 group-hover:text-indigo-500" />
              <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-200">{language === 'EN' ? 'ENGLISH' : 'বাংলা'}</span>
              <ChevronDown size={12} className="text-slate-400" />
            </button> */}

            <div className="h-8 w-[1px] bg-slate-200 dark:bg-slate-800 mx-1"></div>
            
            <button className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-all group">
              <div className="flex flex-col items-end mr-1 hidden sm:flex">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200 leading-none">Admin User</span>
                <span className="text-[10px] text-slate-500 font-medium">Super Admin</span>
              </div>
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold border-2 border-white dark:border-slate-800 shadow-sm group-hover:scale-105 transition-transform">
                AU
              </div>
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className={cn(
          "flex-1 bg-slate-50 dark:bg-slate-950",
          !noScroll ? "overflow-y-auto custom-scrollbar" : "overflow-hidden"
        )}>
          <div className={cn(
            "max-w-[1600px] mx-auto w-full",
            !noScroll ? "min-h-full" : "h-full"
          )}>
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};
