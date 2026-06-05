import React from 'react';
import { Lightbulb, TrendingUp, TrendingDown, AlertTriangle, ArrowRight, Activity, Zap, FileText } from 'lucide-react';
import { useAiStore } from '../../store/useAiStore';
import { cn } from '../../lib/utils';
import { generatePdfReport } from '../../lib/reportUtils';

export const InsightsPanel = () => {
  const { tableData, chartData, isLoading } = useAiStore();

  if (isLoading) {
    return (
      <div className="p-6 space-y-6 animate-pulse bg-white dark:bg-slate-950 h-full border-l border-slate-200 dark:border-slate-800">
        <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-1/3"></div>
        <div className="space-y-3">
          <div className="h-20 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl"></div>
          <div className="h-20 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  const hasData = (tableData && tableData.length > 0) || chartData;

  return (
    <div className="h-full flex flex-col bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800">
      <div className="h-14 border-b border-slate-200 dark:border-slate-800 flex items-center px-4 shrink-0 bg-slate-50/50 dark:bg-transparent">
        <div className="flex items-center gap-2">
          <Activity size={16} className="text-emerald-500" />
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest">Live Insights</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-8 custom-scrollbar">
        {!hasData ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-6 py-12">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center mb-6 shadow-sm">
              <Zap size={24} className="text-slate-400 dark:text-slate-600" />
            </div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-500 leading-relaxed">
              No data analyzed yet. Ask a question to see proactive insights here.
            </p>
          </div>
        ) : (
          <>
            {/* Key Takeaways */}
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                <Lightbulb size={16} />
                <h4 className="text-[10px] font-black uppercase tracking-[0.15em]">Key Takeaways</h4>
              </div>
              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/5 border border-emerald-100 dark:border-emerald-500/10 hover:border-emerald-200 dark:hover:border-emerald-500/30 transition-all group">
                  <div className="flex gap-3">
                    <div className="mt-0.5">
                      <TrendingUp size={14} className="text-emerald-500" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-800 dark:text-slate-200 font-bold">Growth in Electronics</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-500 mt-1.5 leading-relaxed">
                        Sales for "Smart Watches" grew by <span className="text-emerald-600 dark:text-emerald-400 font-bold">24%</span> this week.
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-500/5 border border-amber-100 dark:border-amber-500/10 hover:border-amber-200 dark:hover:border-amber-500/30 transition-all">
                  <div className="flex gap-3">
                    <div className="mt-0.5">
                      <AlertTriangle size={14} className="text-amber-500" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-800 dark:text-slate-200 font-bold">Stock Warning</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-500 mt-1.5 leading-relaxed">
                        3 items in "Accessories" are trending towards critical stockout.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Performance Stats */}
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                <Activity size={16} />
                <h4 className="text-[10px] font-black uppercase tracking-[0.15em]">Operational Health</h4>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-1">Items</span>
                  <span className="text-sm font-black text-slate-900 dark:text-slate-100">{tableData.length || 0}</span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-1">Quality</span>
                  <span className="text-sm font-black text-emerald-500">98%</span>
                </div>
              </div>
            </section>

            {/* Action Items */}
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                <Zap size={16} />
                <h4 className="text-[10px] font-black uppercase tracking-[0.15em]">Smart Actions</h4>
              </div>
              <div className="space-y-1">
                {[
                  "Optimize ad spend",
                  "Restock high-velocity SKUs",
                  "Review pricing tiers"
                ].map((action, i) => (
                  <button 
                    key={i}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all group"
                  >
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-200">{action}</span>
                    <ArrowRight size={14} className="text-slate-300 dark:text-slate-600 group-hover:text-indigo-500 transition-all" />
                  </button>
                ))}
              </div>
            </section>
          </>
        )}
      </div>

      {/* Export Section */}
      {hasData && (
        <div className="p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-transparent">
          <button 
            onClick={() => generatePdfReport(tableData, 'Insight Summary Report')}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-xs font-bold transition-all shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2 group"
          >
            <FileText size={16} className="group-hover:scale-110 transition-transform" />
            Generate PDF Report
          </button>
        </div>
      )}
    </div>
  );
};
