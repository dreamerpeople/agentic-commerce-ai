import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell,
  ScatterChart,
  Scatter,
  AreaChart,
  Area
} from 'recharts';
import { useTheme } from '../../context/ThemeContext';

interface ChartProps {
  type: string;
  data: any;
  height?: number;
}

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-2xl backdrop-blur-md">
        <p className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">{label}</p>
        <div className="space-y-1.5">
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }}></div>
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{entry.name}:</span>
              <span className="text-xs font-black text-slate-900 dark:text-white">{entry.value}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

export const EnhancedChartRenderer = ({ type, data, height = 420 }: ChartProps) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  
  if (!data || !data.labels) return null;

  const rechartsData = data.labels.map((label: string, index: number) => {
    const obj: any = { name: label };
    data.datasets.forEach((dataset: any) => {
      obj[dataset.label] = dataset.data[index];
    });
    return obj;
  });

  const datasets = data.datasets;
  const gridColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
  const textColor = isDark ? '#64748b' : '#94a3b8';

  const renderChart = () => {
    const chartKey = type.toLowerCase().replace(/-/g, '_');
    
    switch (chartKey) {
      case 'line':
        return (
          <LineChart data={rechartsData}>
            <defs>
              <linearGradient id="lineGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={COLORS[0]} stopOpacity={0.1}/>
                <stop offset="95%" stopColor={COLORS[0]} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
            <XAxis dataKey="name" stroke={textColor} fontSize={10} tickLine={false} axisLine={false} dy={10} />
            <YAxis stroke={textColor} fontSize={10} tickLine={false} axisLine={false} dx={-10} />
            <Tooltip content={<CustomTooltip />} />
            <Legend verticalAlign="top" height={36} iconType="circle" />
            {datasets.map((ds: any, i: number) => (
              <Line 
                key={ds.label} 
                type="monotone" 
                dataKey={ds.label} 
                stroke={COLORS[i % COLORS.length]} 
                strokeWidth={3} 
                dot={{ r: 4, fill: COLORS[i % COLORS.length], strokeWidth: 2, stroke: isDark ? '#0f172a' : '#fff' }}
                activeDot={{ r: 6, strokeWidth: 0 }}
              />
            ))}
          </LineChart>
        );

      case 'pie':
        return (
          <PieChart>
            <Pie
              data={rechartsData}
              cx="50%"
              cy="50%"
              outerRadius={130}
              paddingAngle={4}
              dataKey={datasets[0]?.label || 'value'}
            >
              {rechartsData.map((entry: any, index: number) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="transparent" />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend verticalAlign="bottom" height={36} iconType="circle" />
          </PieChart>
        );

      case 'donut':
      case 'doughnut':
        return (
          <PieChart>
            <Pie
              data={rechartsData}
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={130}
              paddingAngle={6}
              dataKey={datasets[0]?.label || 'value'}
            >
              {rechartsData.map((entry: any, index: number) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="transparent" />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend verticalAlign="bottom" height={36} iconType="circle" />
          </PieChart>
        );

      case 'scatter':
        return (
          <ScatterChart>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis dataKey="name" stroke={textColor} fontSize={10} tickLine={false} axisLine={false} />
            <YAxis stroke={textColor} fontSize={10} tickLine={false} axisLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Scatter name={datasets[0]?.label} data={rechartsData} fill={COLORS[0]} />
          </ScatterChart>
        );

      case 'area':
        return (
          <AreaChart data={rechartsData}>
            <defs>
              <linearGradient id="colorArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={COLORS[0]} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={COLORS[0]} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
            <XAxis dataKey="name" stroke={textColor} fontSize={10} tickLine={false} axisLine={false} dy={10} />
            <YAxis stroke={textColor} fontSize={10} tickLine={false} axisLine={false} dx={-10} />
            <Tooltip content={<CustomTooltip />} />
            <Area 
              type="monotone" 
              dataKey={datasets[0]?.label} 
              stroke={COLORS[0]} 
              fillOpacity={1} 
              fill="url(#colorArea)" 
              strokeWidth={3}
            />
          </AreaChart>
        );

      case 'stacked_bar_horizontal':
        return (
          <BarChart data={rechartsData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={gridColor} />
            <XAxis type="number" stroke={textColor} fontSize={10} tickLine={false} axisLine={false} />
            <YAxis type="category" dataKey="name" stroke={textColor} fontSize={10} tickLine={false} axisLine={false} width={100} />
            <Tooltip content={<CustomTooltip />} />
            <Legend verticalAlign="top" height={36} iconType="circle" />
            {datasets.map((ds: any, i: number) => (
              <Bar 
                key={ds.label} 
                dataKey={ds.label} 
                stackId="a" 
                fill={COLORS[i % COLORS.length]} 
                radius={[0, 0, 0, 0]}
              />
            ))}
          </BarChart>
        );

      case 'stacked_bar_vertical':
      case 'stacked_bar':
      case 'stacked':
        return (
          <BarChart data={rechartsData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
            <XAxis dataKey="name" stroke={textColor} fontSize={10} tickLine={false} axisLine={false} dy={10} />
            <YAxis stroke={textColor} fontSize={10} tickLine={false} axisLine={false} dx={-10} />
            <Tooltip content={<CustomTooltip />} />
            <Legend verticalAlign="top" height={36} iconType="circle" />
            {datasets.map((ds: any, i: number) => (
              <Bar 
                key={ds.label} 
                dataKey={ds.label} 
                stackId="a" 
                fill={COLORS[i % COLORS.length]} 
                radius={[0, 0, 0, 0]}
              />
            ))}
          </BarChart>
        );

      case 'bar':
      default:
        return (
          <BarChart data={rechartsData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
            <XAxis dataKey="name" stroke={textColor} fontSize={10} tickLine={false} axisLine={false} dy={10} />
            <YAxis stroke={textColor} fontSize={10} tickLine={false} axisLine={false} dx={-10} />
            <Tooltip content={<CustomTooltip />} />
            <Legend verticalAlign="top" height={36} iconType="circle" />
            {datasets.map((ds: any, i: number) => (
              <Bar 
                key={ds.label} 
                dataKey={ds.label} 
                fill={COLORS[i % COLORS.length]} 
                radius={[6, 6, 0, 0]}
              />
            ))}
          </BarChart>
        );
    }
  };

  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        {renderChart()}
      </ResponsiveContainer>
    </div>
  );
};
