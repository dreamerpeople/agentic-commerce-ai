import React, { useRef, useEffect, useState } from 'react';
import { Send, User as UserIcon, Bot, Sparkles, RefreshCcw, Copy, Check, MessageSquarePlus, AtSign, X } from 'lucide-react';
import { useAiStore } from '../../store/useAiStore';
import { MarkdownRenderer } from './MarkdownRenderer';
import { cn } from '../../lib/utils';
import dayjs from 'dayjs';
import { User, MOCK_USERS } from '../../types';
import { WeatherCard } from '../WeatherCard';
import { NewsCard } from '../NewsCard';

interface ChatPanelProps {
  onSubmit?: (value: string, recipients: User[]) => void;
  selectedUsers: User[];
  setSelectedUsers: React.Dispatch<React.SetStateAction<User[]>>;
}

export const ChatPanel = ({ onSubmit, selectedUsers, setSelectedUsers }: ChatPanelProps) => {
  const { 
    chatHistory, 
    prompt, 
    setPrompt, 
    isLoading, 
    addMessage, 
    clearHistory 
  } = useAiStore();
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [copiedIndex, setCopiedIndex] = React.useState<number | null>(null);
  const [showMentions, setShowMentions] = useState(false);
  const [mentionQuery, setMentionQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const filteredUsers = MOCK_USERS.filter(user => 
    (user.name.toLowerCase().includes(mentionQuery.toLowerCase()) || 
     user.email.toLowerCase().includes(mentionQuery.toLowerCase())) &&
    !selectedUsers.find(u => u.id === user.id)
  );

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory, isLoading]);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    const cursorPosition = e.target.selectionStart;
    const textBeforeCursor = value.slice(0, cursorPosition);
    const lastAtSymbol = textBeforeCursor.lastIndexOf('@');

    if (lastAtSymbol !== -1 && (lastAtSymbol === 0 || textBeforeCursor[lastAtSymbol - 1] === ' ')) {
      const query = textBeforeCursor.slice(lastAtSymbol + 1);
      setMentionQuery(query);
      setShowMentions(true);
      setHighlightedIndex(0);
    } else {
      setShowMentions(false);
    }
    setPrompt(value);
  };

  const insertMention = (user: User) => {
    const cursorPosition = inputRef.current?.selectionStart || 0;
    const textBeforeCursor = prompt.slice(0, cursorPosition);
    const lastAtSymbol = textBeforeCursor.lastIndexOf('@');
    
    const newPrompt = 
      prompt.slice(0, lastAtSymbol) + 
      prompt.slice(cursorPosition);
    
    setPrompt(newPrompt);
    setSelectedUsers([...selectedUsers, user]);
    setShowMentions(false);
    setMentionQuery('');
    inputRef.current?.focus();
  };

  const removeUser = (id: number) => {
    setSelectedUsers(selectedUsers.filter(u => u.id !== id));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (showMentions) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setHighlightedIndex(prev => (prev + 1) % filteredUsers.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setHighlightedIndex(prev => (prev - 1 + filteredUsers.length) % filteredUsers.length);
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        if (filteredUsers[highlightedIndex]) {
          insertMention(filteredUsers[highlightedIndex]);
        }
      } else if (e.key === 'Escape') {
        setShowMentions(false);
      }
    } else if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = () => {
    if (!prompt.trim() && selectedUsers.length === 0) return;
    onSubmit?.(prompt, selectedUsers);
  };

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const suggestedQuestions = [
    "Compare this to last month",
    "Show me the top 5 products",
    "Explain the trend in detail",
    "Download this as Excel"
  ];

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800">
      {/* Chat Header */}
      <div className="h-14 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-indigo-500/20 flex items-center justify-center">
            <Sparkles size={14} className="text-indigo-400" />
          </div>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">AI Co-pilot</span>
        </div>
        <button 
          onClick={clearHistory}
          className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors cursor-pointer"
          title="Clear Conversation"
        >
          <RefreshCcw size={14} />
        </button>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar"
      >
        {chatHistory.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4 px-8">
            <div className="w-16 h-16 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center shadow-2xl">
              <Bot size={32} className="text-indigo-500" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 italic">How can I help you today?</h3>
              <p className="text-sm text-slate-500 max-w-[240px]">
                Ask me to analyze sales, generate reports, or mail data to stakeholders.
              </p>
            </div>
            
            <div className="grid grid-cols-1 gap-2 w-full max-w-xs pt-4">
              {["What are our top selling products?", "Show monthly revenue trends", "Send the daily report to @Sirajul"].map((q) => (
                <button 
                  key={q}
                  onClick={() => {
                    setPrompt(q);
                    // If it contains @Sirajul, we should ideally handle the selection but for a quick demo:
                    if (q.includes('@Sirajul')) {
                      setSelectedUsers([MOCK_USERS[0]]);
                    }
                    // onSubmit?.(q, []); // Let them click send
                  }}
                  className="text-left px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 hover:border-indigo-500/50 hover:text-indigo-600 dark:hover:text-slate-200 transition-all flex items-center gap-3 group"
                >
                  <MessageSquarePlus size={14} className="text-slate-400 group-hover:text-indigo-500" />
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          chatHistory.map((msg, i) => (
            <div 
              key={i} 
              className={cn(
                "flex flex-col gap-2 animate-slide-in-from-bottom",
                msg.role === 'user' ? "items-end" : "items-start"
              )}
            >
              <div className={cn(
                "flex gap-3 max-w-[90%]",
                msg.role === 'user' ? "flex-row-reverse" : "flex-row"
              )}>
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1 shadow-sm font-bold text-[10px]",
                  msg.role === 'user' 
                    ? "bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400" 
                    : "bg-indigo-600 text-white"
                )}>
                  {msg.role === 'user' ? <UserIcon size={14} /> : <Bot size={14} />}
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="relative group/msg">
                    <div className={cn(
                      "px-4 py-3 rounded-2xl text-sm leading-relaxed",
                      msg.role === 'user' 
                        ? "bg-indigo-600 text-white rounded-tr-none shadow-lg shadow-indigo-500/10" 
                        : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none shadow-sm"
                    )}>
                      {msg.role === 'assistant' ? (
                        <div className="space-y-4">
                          <MarkdownRenderer content={msg.text} />
                          {msg.type === 'weather' && msg.data && (
                            <div className="pt-2 animate-in zoom-in-95 duration-300">
                              <WeatherCard data={msg.data} />
                            </div>
                          )}
                          {msg.type === 'news' && msg.data && (
                            <div className="pt-2 animate-in zoom-in-95 duration-300">
                              <NewsCard articles={msg.data} />
                            </div>
                          )}
                        </div>
                      ) : (
                        <p>{msg.text}</p>
                      )}
                    </div>

                    {/* Hover Copy Button */}
                    <button 
                      onClick={() => handleCopy(msg.text, i)}
                      className={cn(
                        "absolute top-2 opacity-50 group-hover/msg:opacity-100 transition-all p-1.5 rounded-lg backdrop-blur-md shadow-sm z-10 cursor-pointer",
                        msg.role === 'user'
                          ? "-left-10 bg-indigo-500/20 text-white hover:bg-indigo-500/40 border border-white/10"
                          : "-right-10 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-700"
                      )}
                      title="Copy message"
                    >
                      {copiedIndex === i ? <Check size={14} className={msg.role === 'user' ? "text-white" : "text-emerald-500"} /> : <Copy size={14} />}
                    </button>
                  </div>
                  
                  <div className={cn(
                    "flex items-center gap-3 px-1",
                    msg.role === 'user' ? "flex-row-reverse" : "flex-row"
                  )}>
                    <span className="text-[10px] text-slate-500 font-medium tracking-tight">
                      {msg.timestamp}
                    </span>
                    <div className="flex items-center gap-2">
                      {msg.role === 'assistant' && (msg.chartData || msg.data) && (
                        <button 
                          onClick={() => {
                            if (msg.chartData) {
                              useAiStore.getState().setChartData(msg.chartData);
                              useAiStore.getState().setChartType(msg.chartType || 'bar');
                              useAiStore.getState().setActiveTab('chart');
                            }
                            if (msg.data && Array.isArray(msg.data)) {
                              useAiStore.getState().setTableData(msg.data);
                              if (!msg.chartData) useAiStore.getState().setActiveTab('table');
                            }
                          }}
                          className="flex items-center gap-1 px-1.5 py-0.5 bg-indigo-500/5 dark:bg-indigo-500/10 border border-indigo-500/10 dark:border-indigo-500/20 rounded text-[9px] font-black text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/10 dark:hover:bg-indigo-500/20 transition-all cursor-pointer"
                          title="Restore to dashboard"
                        >
                          <RefreshCcw size={10} />
                          RESTORE
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
        
        {isLoading && (
          <div className="flex gap-3 items-start animate-pulse">
            <div className="w-8 h-8 rounded-full bg-indigo-600/20 flex items-center justify-center">
              <Bot size={14} className="text-indigo-400" />
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3 rounded-2xl rounded-tl-none shadow-sm">
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-1.5 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-1.5 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full animate-bounce"></div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Suggested Questions */}
      {!isLoading && chatHistory.length > 0 && (
        <div className="px-4 py-2 flex flex-wrap gap-2 overflow-x-auto scrollbar-hide">
          {suggestedQuestions.map((q) => (
            <button 
              key={q}
              onClick={() => {
                setPrompt(q);
                onSubmit?.(q, []);
              }}
              className="px-3 py-1.5 rounded-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-500 dark:text-slate-400 hover:bg-indigo-500/5 dark:hover:bg-indigo-500/10 hover:border-indigo-500/50 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all whitespace-nowrap"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Input Area */}
      <div className="p-4 bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800">
        {/* Selected Users Chips */}
        {selectedUsers.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {selectedUsers.map(user => (
              <div 
                key={user.id} 
                className="flex items-center gap-1.5 pl-1.5 pr-1 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold animate-in zoom-in-95"
              >
                <div className="w-4 h-4 rounded bg-indigo-600 text-white flex items-center justify-center text-[8px]">
                  {user.avatar}
                </div>
                <span>{user.name}</span>
                <button 
                  onClick={() => removeUser(user.id)}
                  className="p-0.5 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 rounded transition-colors text-indigo-500 dark:text-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300"
                >
                  <X size={10} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="relative group">
          {/* Mentions Dropdown */}
          {showMentions && filteredUsers.length > 0 && (
            <div className="absolute bottom-full left-0 w-full mb-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-50 animate-in slide-in-from-bottom-2">
              <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 flex items-center justify-between">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Select Recipients</span>
                <AtSign size={10} className="text-slate-400" />
              </div>
              <div className="max-h-[200px] overflow-y-auto custom-scrollbar">
                {filteredUsers.map((user, index) => (
                  <button
                    key={user.id}
                    onClick={() => insertMention(user)}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3 transition-colors text-left",
                      index === highlightedIndex ? "bg-indigo-50 dark:bg-indigo-500/10" : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    )}
                  >
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 to-indigo-600 flex items-center justify-center text-white text-[10px] font-black shadow-sm">
                      {user.avatar}
                    </div>
                    <div className="flex flex-col">
                      <span className={cn(
                        "text-xs font-bold",
                        index === highlightedIndex ? "text-indigo-600 dark:text-indigo-400" : "text-slate-700 dark:text-slate-200"
                      )}>{user.name}</span>
                      <span className="text-[10px] text-slate-500">{user.email}</span>
                    </div>
                    {index === highlightedIndex && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          <textarea 
            ref={inputRef}
            value={prompt}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="Type @ to mention team members..."
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 pl-4 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/50 transition-all resize-none min-h-[50px] max-h-[200px] placeholder:text-slate-400 dark:placeholder:text-slate-600 text-slate-900 dark:text-slate-100"
            rows={3}
          />
          <button 
            disabled={(!prompt.trim() && selectedUsers.length === 0) || isLoading}
            onClick={handleSend}
            className="absolute right-2 bottom-2 w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-500 disabled:opacity-50 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-600 transition-all shadow-lg shadow-indigo-500/20 cursor-pointer disabled:cursor-not-allowed"
          >
            <Send size={18} />
          </button>
        </div>
        <div className="mt-2 flex items-center justify-between px-1">
          <span className="text-[10px] text-slate-500 font-medium italic">
            Mention team members with <span className="font-bold text-indigo-500">@</span> to mail them.
          </span>
          <div className="flex gap-2">
            <kbd className="px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-[9px] text-slate-500 font-mono">Shift + Enter for new line</kbd>
          </div>
        </div>
      </div>
    </div>
  );
};
