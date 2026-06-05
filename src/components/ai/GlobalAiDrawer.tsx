import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, Bot, MessageSquare } from 'lucide-react';
import { ChatPanel } from './ChatPanel';
import { cn } from '../../lib/utils';
import { useLocation } from 'react-router-dom';
import { User } from '../../types';

export const GlobalAiDrawer = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  const location = useLocation();

  // Hide on the main query page since it has its own chat panel
  if (location.pathname === '/query') return null;

  return (
    <>
      {/* Floating Toggle Button */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(true)}
        className="fixed bottom-8 right-8 w-16 h-16 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-[0_8px_32px_rgba(79,70,229,0.4)] z-[60] group border-4 border-white dark:border-slate-800"
      >
        <Bot size={28} className="group-hover:rotate-12 transition-transform" />
        <div className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-800 animate-pulse" />
      </motion.button>

      {/* Drawer Overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[70]"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-screen w-full max-w-[450px] bg-white dark:bg-slate-950 shadow-[-20px_0_50px_rgba(0,0,0,0.2)] z-[80] flex flex-col border-l border-slate-200 dark:border-slate-800"
            >
              <div className="h-16 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-6 bg-slate-50 dark:bg-slate-900 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                    <Bot size={20} className="text-white" />
                  </div>
                  <div>
                    <h2 className="text-sm font-black text-slate-900 dark:text-slate-100 tracking-tight uppercase">AI Co-pilot</h2>
                    <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest">Always Active</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-all text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-hidden">
                {/* Reusing ChatPanel but without the extra border-r it has by default */}
                <div className="h-full chat-panel-global">
                   <ChatPanel 
                     selectedUsers={selectedUsers} 
                     setSelectedUsers={setSelectedUsers} 
                   />
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
