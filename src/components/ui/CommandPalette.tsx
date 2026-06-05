import React, { useState, useEffect, useCallback } from 'react';
import { 
  Search, 
  Command, 
  MessageSquare, 
  BarChart3, 
  FileText, 
  Settings, 
  ArrowRight,
  TrendingUp,
  Sparkles,
  Database,
  Bot
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useNavigate } from 'react-router-dom';

export const CommandPalette = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const toggle = useCallback(() => setIsOpen(prev => !prev), []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        toggle();
      }
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    
    // Custom event listener for manual triggers
    const handleOpenCommandPalette = () => setIsOpen(true);
    window.addEventListener('open-command-palette', handleOpenCommandPalette);
    window.addEventListener('keydown', handleKeyDown);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('open-command-palette', handleOpenCommandPalette);
    };
  }, [toggle]);

  const items = [
    { icon: Sparkles, label: 'Ask AI: Recent trends in Dhaka', category: 'Smart Actions', path: '/query?q=dhaka+trends' },
    { icon: Bot, label: 'Global AI Co-pilot', category: 'Smart Actions', path: '/query' },
    { icon: Database, label: 'Inventory Dataset', category: 'Data', path: '/reports' },
    { icon: BarChart3, label: 'Performance Analytics', category: 'Navigation', path: '/analytics' },
    { icon: FileText, label: 'Go to Reports', category: 'Navigation', path: '/reports' },
    { icon: MessageSquare, label: 'Smart Query Dashboard', category: 'Navigation', path: '/query' },
  ];

  const filteredItems = items.filter(item => 
    item.label.toLowerCase().includes(search.toLowerCase()) ||
    item.category.toLowerCase().includes(search.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-start justify-center pt-[15vh] px-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-md animate-in fade-in duration-300" onClick={() => setIsOpen(false)} />
      
      <div className="relative w-full max-w-xl bg-white dark:bg-[#0f1117] border border-slate-200 dark:border-slate-800 rounded-3xl shadow-[0_0_50px_-12px_rgba(0,0,0,0.5)] overflow-hidden animate-in zoom-in-95 duration-200 ring-1 ring-slate-200 dark:ring-slate-800">
        <div className="flex items-center px-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
          <Search size={20} className="text-slate-400" />
          <input 
            autoFocus
            type="text" 
            placeholder="Type a command or search..." 
            className="flex-1 bg-transparent border-none py-5 px-4 text-base text-slate-800 dark:text-slate-100 focus:outline-none placeholder:text-slate-500"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
            <kbd className="text-[10px] text-slate-500 font-bold tracking-widest">ESC</kbd>
          </div>
        </div>

        <div className="max-h-[400px] overflow-y-auto p-3">
          {filteredItems.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">No results found for "{search}"</p>
              <p className="text-xs text-slate-400 dark:text-slate-500">Try searching for "Analytics" or "Reports"</p>
            </div>
          ) : (
            <div className="space-y-6 py-2 px-1">
              {['Smart Actions', 'Navigation', 'Data', 'System'].map(category => {
                const categoryItems = filteredItems.filter(i => i.category === category);
                if (categoryItems.length === 0) return null;
                
                return (
                  <div key={category} className="space-y-2">
                    <p className="px-3 text-[10px] font-bold text-slate-400 dark:text-slate-600 uppercase tracking-[0.2em]">{category}</p>
                    {categoryItems.map((item, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          navigate(item.path);
                          setIsOpen(false);
                        }}
                        className="w-full flex items-center justify-between px-3 py-3 rounded-2xl hover:bg-indigo-600/5 dark:hover:bg-indigo-600/10 group transition-all"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center group-hover:border-indigo-500/30 group-hover:shadow-lg group-hover:shadow-indigo-500/10 transition-all">
                            <item.icon size={18} className="text-slate-500 dark:text-slate-400 group-hover:text-indigo-500" />
                          </div>
                          <span className="text-sm font-medium text-slate-700 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-slate-100">{item.label}</span>
                        </div>
                        <ArrowRight size={16} className="text-slate-300 dark:text-slate-700 group-hover:text-indigo-500 transform translate-x-0 group-hover:translate-x-1 transition-all" />
                      </button>
                    ))}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="px-5 py-3 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <kbd className="px-2 py-0.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-[10px] text-slate-500 font-bold shadow-sm">↵</kbd>
              <span className="text-[11px] text-slate-500 font-medium">to select</span>
            </div>
            <div className="flex items-center gap-2">
              <kbd className="px-2 py-0.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-[10px] text-slate-500 font-bold shadow-sm">↑↓</kbd>
              <span className="text-[11px] text-slate-500 font-medium">to navigate</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-indigo-500 dark:text-indigo-400">
            <Sparkles size={14} className="animate-pulse" />
            <span className="text-[10px] font-bold tracking-widest uppercase">Agentic Search</span>
          </div>
        </div>
      </div>
    </div>
  );
};
