import React, { useEffect, useState } from 'react';
import { Layout } from '../components/layout/Layout';
import { Card, CardHeader, CardContent } from '../components/ui/Card';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  ShoppingBag, 
  DollarSign, 
  CreditCard,
  ArrowRight,
  Sparkles,
  Calendar
} from 'lucide-react';
import { EnhancedChartRenderer } from '../components/charts/EnhancedChartRenderer';
import { cn } from '../lib/utils';
import { useLanguage } from '../context/LanguageContext';
import { getDashboardSummary } from '../services/api';

const KPICard = ({ title, value, trend, trendValue, icon: Icon, color }: any) => (
  <Card className="hover:ring-2 hover:ring-indigo-500/10 transition-all cursor-default group shadow-sm">
    <CardContent className="p-6">
      <div className="flex justify-between items-start">
        <div className="space-y-3">
          <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">{title}</p>
          <h3 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">{value}</h3>
          <div className="flex items-center gap-2">
            <div className={cn(
              "flex items-center gap-0.5 px-2 py-0.5 rounded-lg text-[10px] font-bold shadow-sm",
              trend === 'up' ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20" : "bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20"
            )}>
              {trend === 'up' ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
              {trendValue}
            </div>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">vs last month</span>
          </div>
        </div>
        <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center border shadow-sm group-hover:scale-110 transition-transform duration-300", color)}>
          <Icon size={20} />
        </div>
      </div>
    </CardContent>
  </Card>
);

export function Home() {
  const { t } = useLanguage();
  const [summaryData, setSummaryData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getDashboardSummary();
        if (res?.data) {
          setSummaryData(res.data);
        }
      } catch (error) {
        console.error("Failed to fetch dashboard summary:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);
  
  const revenueData = summaryData ? {
    labels: summaryData.topProducts?.map((p: any) => p.product),
    datasets: [{
      label: 'Revenue',
      data: summaryData.topProducts?.map((p: any) => p.revenue),
    }]
  } : { labels: [], datasets: [] };

  const categoryData = summaryData ? {
    labels: summaryData.salesByCategory?.map((c: any) => c.category),
    datasets: [{
      label: 'Sales',
      data: summaryData.salesByCategory?.map((c: any) => c.totalSales),
    }]
  } : { labels: [], datasets: [] };

  if (isLoading) {
    return (
      <Layout>
        <div className="p-8 max-w-7xl mx-auto w-full space-y-8">
          <div className="flex justify-between items-center mb-8">
            <div className="space-y-3">
              <div className="h-8 w-64 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse" />
              <div className="h-4 w-48 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse" />
            </div>
            <div className="h-10 w-64 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse hidden md:block" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4]?.map(i => (
              <Card key={i}>
                <CardContent className="p-6 h-[112px] bg-slate-100 dark:bg-slate-800/50 animate-pulse rounded-xl">
                  <div />
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="lg:col-span-2">
              <CardContent className="h-[430px] bg-slate-100 dark:bg-slate-800/50 animate-pulse rounded-xl">
                <div />
              </CardContent>
            </Card>
            <Card>
              <CardContent className="h-[480px] bg-slate-100 dark:bg-slate-800/50 animate-pulse rounded-xl">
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
      <div className="p-8 max-w-7xl mx-auto w-full space-y-8 animate-in fade-in duration-700">
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 flex items-center gap-3 tracking-tight">
              {t('welcome')} <Sparkles size={28} className="text-indigo-500 animate-pulse" />
            </h1>
            <p className="text-sm font-medium text-slate-500">Here's what's happening with your store today.</p>
          </div>
          <div className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1 rounded-2xl shadow-sm">
            <button className="px-5 py-2 text-[11px] font-black uppercase tracking-widest bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">Today</button>
            <button className="px-5 py-2 text-[11px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 transition-colors">7 Days</button>
            <button className="px-5 py-2 text-[11px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 transition-colors">30 Days</button>
            <div className="w-[1px] h-4 bg-slate-200 dark:bg-slate-800 mx-2"></div>
            <button className="p-2 text-slate-400 hover:text-indigo-500 transition-colors">
              <Calendar size={18} />
            </button>
          </div>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <KPICard 
            title={t('revenue')} 
            value={summaryData ? `$${summaryData.totalRevenue?.toLocaleString()}` : "$0"} 
            trend="up" 
            trendValue="+14.2%" 
            icon={DollarSign} 
            color="bg-indigo-50 dark:bg-indigo-500/10 border-indigo-100 dark:border-indigo-500/20 text-indigo-600 dark:text-indigo-400"
          />
          <KPICard 
            title={t('orders')} 
            value={summaryData ? summaryData.totalOrders?.toLocaleString() : "0"} 
            trend="up" 
            trendValue="+8.1%" 
            icon={ShoppingBag} 
            color="bg-emerald-50 dark:bg-emerald-500/10 border-emerald-100 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-400"
          />
          <KPICard 
            title="Avg. Order Value" 
            value={summaryData ? `$${summaryData.averageOrderValue?.toLocaleString()}` : "$0"} 
            trend="down" 
            trendValue="-2.4%" 
            icon={CreditCard} 
            color="bg-purple-50 dark:bg-purple-500/10 border-purple-100 dark:border-purple-500/20 text-purple-600 dark:text-purple-400"
          />
          <KPICard 
            title={t('customers')} 
            value={summaryData ? summaryData.activeCustomers?.toLocaleString() : "0"} 
            trend="up" 
            trendValue="+12.5%" 
            icon={Users} 
            color="bg-sky-50 dark:bg-sky-500/10 border-sky-100 dark:border-sky-500/20 text-sky-600 dark:text-sky-400"
          />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex flex-col">
                <span className="text-sm font-black text-slate-900 dark:text-slate-100 tracking-tight uppercase">Top Products Revenue</span>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] font-bold mt-1">Product Overview</span>
              </div>
              <button className="text-[10px] text-indigo-600 dark:text-indigo-400 font-black tracking-widest hover:underline flex items-center gap-2 uppercase">
                {t('reports')} <ArrowRight size={14} />
              </button>
            </CardHeader>
            <CardContent className="h-[350px] p-6">
              <EnhancedChartRenderer type="area" data={revenueData} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex flex-col">
                <span className="text-sm font-black text-slate-900 dark:text-slate-100 tracking-tight uppercase">Sales by Category</span>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] font-bold mt-1">Distribution</span>
              </div>
            </CardHeader>
            <CardContent className="h-[400px] p-8">
              <EnhancedChartRenderer type="pie" data={categoryData} />
            </CardContent>
          </Card>
        </div>

        {/* Recent Alerts / Updates */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-12">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <span className="text-sm font-black text-slate-900 dark:text-slate-100 tracking-tight uppercase">{t('alerts')}</span>
                <span className="text-[10px] bg-rose-500/10 text-rose-600 dark:text-rose-500 px-3 py-1 rounded-full font-black uppercase tracking-widest border border-rose-500/20 shadow-sm">3 New</span>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {[
                { title: 'Inventory Stockout', desc: '5 items in Fashion are below safety stock.', time: '2h ago', level: 'high' },
                { title: 'Traffic Spike', desc: 'Website traffic increased by 40% in the last hour.', time: '4h ago', level: 'medium' },
                { title: 'Payment Gateway', desc: '3 failed transactions from Dhaka region.', time: '5h ago', level: 'medium' },
              ]?.map((alert, i) => (
                <div key={i} className="flex items-center gap-5 p-5 border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-all group cursor-pointer">
                  <div className={cn(
                    "w-3 h-3 rounded-full shrink-0 shadow-sm transition-transform group-hover:scale-125",
                    alert.level === 'high' ? "bg-rose-500 shadow-rose-500/40" : "bg-amber-500"
                  )} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-black text-slate-900 dark:text-slate-200 truncate">{alert.title}</p>
                    <p className="text-[11px] font-medium text-slate-500 truncate mt-1">{alert.desc}</p>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-600 whitespace-nowrap">{alert.time}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-indigo-600/5 to-purple-600/5 border-indigo-500/20 shadow-lg shadow-indigo-500/5">
            <CardHeader className="bg-transparent border-indigo-500/10">
              <div className="flex items-center gap-3">
                <span className="text-sm font-black text-slate-900 dark:text-slate-100 tracking-tight uppercase">{t('predictions')}</span>
                <Sparkles size={18} className="text-indigo-500" />
              </div>
            </CardHeader>
            <CardContent className="p-8 flex flex-col justify-between h-[220px]">
              <div className="space-y-5">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-300 leading-relaxed italic">
                  "Based on current trends, we forecast a <span className="text-emerald-600 dark:text-emerald-400 font-black tracking-tight underline decoration-emerald-500/30 underline-offset-4">12% increase</span> in revenue for the next 48 hours."
                </p>
                <div className="flex gap-3">
                  <span className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[10px] font-bold text-slate-500 dark:text-slate-400 shadow-sm">#EID-OFFER</span>
                  <span className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[10px] font-bold text-slate-500 dark:text-slate-400 shadow-sm">#Dhaka-Region</span>
                </div>
              </div>
              <button className="w-full py-4 rounded-[18px] bg-indigo-600 text-white text-xs font-black uppercase tracking-[0.2em] shadow-xl shadow-indigo-500/20 hover:bg-indigo-500 transition-all active:scale-[0.98]">
                {t('analytics')}
              </button>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
