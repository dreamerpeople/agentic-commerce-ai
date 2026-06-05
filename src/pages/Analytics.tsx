import React, { useState, useEffect } from 'react';
import { Layout } from '../components/layout/Layout';
import { Card, CardHeader, CardContent } from '../components/ui/Card';
import { 
  TrendingUp, 
  Zap, 
  BarChart3, 
  Target, 
  Sparkles,
  ArrowUpRight,
  ShieldCheck,
  BrainCircuit
} from 'lucide-react';
import { EnhancedChartRenderer } from '../components/charts/EnhancedChartRenderer';
import { useLanguage } from '../context/LanguageContext';
import { getAnalyticsSummary } from '../services/api';

export function Analytics() {
  const { t } = useLanguage();
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getAnalyticsSummary();
        setAnalyticsData(res);
      } catch (error) {
        console.error("Failed to fetch analytics summary:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const chartData = analyticsData?.chart_data ? {
    labels: analyticsData.chart_data.labels,
    datasets: analyticsData.chart_data.datasets?.map((ds: any) => ({
      label: ds.label,
      data: ds.values || ds.data
    }))
  } : {
    labels: ['Actual Sales', 'Forecasted Sales', 'Conversion Rate', 'Retention Rate', 'Churn Rate'],
    datasets: [{ label: 'Metrics', data: [0, 0, 0, 0, 0] }]
  };

  const conversionRate = analyticsData?.conversionRate || 0;
  const retentionRate = analyticsData?.retentionRate || 0;
  const churnRate = analyticsData?.churnRate || 0;

  const performanceMetrics = [
    { label: 'Conversion Rate', value: `${conversionRate}`, change: '+0.5%', desc: 'Optimization successful' },
    { label: 'Retention Rate', value: `${retentionRate}`, change: '+2.1%', desc: 'Customer loyalty rising' },
    { label: 'Churn Rate', value: `${churnRate}`, change: '-0.2%', desc: 'Below industry average' },
  ];

  if (isLoading) {
    return (
      <Layout>
        <div className="p-8 space-y-8 max-w-7xl mx-auto w-full">
          <div className="flex justify-between items-center mb-8">
            <div className="space-y-3">
              <div className="h-8 w-64 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse" />
              <div className="h-4 w-48 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse" />
            </div>
            <div className="h-8 w-32 bg-slate-200 dark:bg-slate-800 rounded-full animate-pulse hidden md:block" />
          </div>
          
          <Card>
            <CardContent className="h-[450px] bg-slate-100 dark:bg-slate-800/50 animate-pulse rounded-xl">
              <div />
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3]?.map(i => (
              <Card key={i}>
                <CardContent className="p-6 h-[112px] bg-slate-100 dark:bg-slate-800/50 animate-pulse rounded-xl">
                  <div />
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pb-12">
            <Card>
              <CardContent className="h-[300px] bg-slate-100 dark:bg-slate-800/50 animate-pulse rounded-xl">
                <div />
              </CardContent>
            </Card>
            <Card>
              <CardContent className="h-[300px] bg-slate-100 dark:bg-slate-800/50 animate-pulse rounded-xl">
                <div />
              </CardContent>
            </Card>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-8 space-y-8 max-w-7xl mx-auto w-full animate-in fade-in duration-700">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 flex items-center gap-2 tracking-tight">
              {t('analytics')} <BrainCircuit size={28} className="text-indigo-500" />
            </h1>
            <p className="text-sm font-medium text-slate-500">AI-driven forecasts and performance modeling.</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-[10px] font-black text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/20 uppercase tracking-widest shadow-sm">
              <ShieldCheck size={14} /> Model: Enterprise-V4
            </span>
          </div>
        </div>

        {/* Prediction Chart */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 shadow-sm">
                  <TrendingUp size={24} className="text-indigo-500" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-slate-100 tracking-tight uppercase">{t('predictions')}</h3>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest mt-0.5">Next 7 days prediction model</p>
                </div>
              </div>
              <div className="hidden sm:flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.4)]"></div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest">Actual</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700"></div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest">Forecasted</span>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="h-[450px] p-8">
            <EnhancedChartRenderer type={analyticsData?.chartType === 'stacked_bar_vertical' ? 'bar' : (analyticsData?.chartType || 'bar')} data={chartData} />
          </CardContent>
        </Card>

        {/* Intelligence Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {performanceMetrics?.map((m, i) => (
            <Card key={i} className="group hover:border-indigo-500/30 transition-all cursor-default">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">{m.label}</span>
                  <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 group-hover:bg-indigo-500/10 group-hover:border-indigo-500/20 transition-all shadow-sm">
                    <ArrowUpRight size={16} className="text-slate-400 group-hover:text-indigo-500" />
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex items-end gap-3">
                    <span className="text-3xl font-black text-slate-900 dark:text-slate-100 tracking-tighter">{m.value}</span>
                    <span className="text-xs font-bold text-emerald-500 mb-1.5">{m.change}</span>
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-500 font-bold italic tracking-tight uppercase">{m.desc}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* AI Recommendations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pb-12">
          <Card className="bg-indigo-600/5 dark:bg-indigo-600/5 border-indigo-500/20">
            <CardHeader className="bg-transparent border-indigo-500/10">
              <div className="flex items-center gap-3">
                <Sparkles size={18} className="text-indigo-500" />
                <span className="text-sm font-black text-slate-900 dark:text-slate-100 tracking-tight uppercase">Growth Opportunities</span>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              {[
                "Target Dhaka region for upcoming summer collection campaign.",
                "Implement tiered loyalty rewards for Top 10% customers.",
                "Optimize checkout flow for mobile devices in evening peak hours."
              ]?.map((item, i) => (
                <div key={i} className="flex gap-4 items-start p-4 rounded-2xl bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 hover:border-indigo-500/40 hover:shadow-lg transition-all cursor-pointer group">
                  <div className="w-6 h-6 rounded-lg bg-indigo-500/10 flex items-center justify-center shrink-0 mt-0.5">
                    <Zap size={14} className="text-indigo-500" />
                  </div>
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-400 leading-relaxed group-hover:text-slate-900 dark:group-hover:text-slate-200 transition-colors">{item}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <Target size={18} className="text-rose-500" />
                <span className="text-sm font-black text-slate-900 dark:text-slate-100 tracking-tight uppercase">Risk Assessment</span>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              {[
                "Competitor pricing dropped by 15% in 'Accessories' category.",
                "Shipping delays expected in Sylhet region due to weather.",
                "High churn detected in first-time buyers from last weekend."
              ]?.map((item, i) => (
                <div key={i} className="flex gap-4 items-start p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 hover:border-rose-500/40 transition-all cursor-pointer group">
                  <div className="w-6 h-6 rounded-lg bg-rose-500/10 flex items-center justify-center shrink-0 mt-0.5">
                    <Target size={14} className="text-rose-500" />
                  </div>
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-400 leading-relaxed group-hover:text-slate-900 dark:group-hover:text-slate-200 transition-colors">{item}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
