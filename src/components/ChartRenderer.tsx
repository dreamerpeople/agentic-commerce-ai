import React from "react";
import { Bar, Line, Pie, Scatter } from "react-chartjs-2";
import {
  Chart as ChartJS,
  registerables,
  ChartOptions,
} from "chart.js";
import { ChartType } from "../types";

ChartJS.register(...registerables);

const CHART_OPTIONS: ChartOptions<any> = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      labels: {
        color: "var(--muted)",
        font: { family: "'DM Sans'" },
      },
    },
  },
  scales: {
    x: {
      grid: { color: "var(--border)" },
      ticks: { color: "var(--muted)", font: { family: "'DM Sans'" } },
    },
    y: {
      grid: { color: "var(--border)" },
      ticks: { color: "var(--muted)", font: { family: "'DM Sans'" } },
    },
  },
};

const PIE_OPTIONS: ChartOptions<"pie"> = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: "right" as const,
      labels: {
        color: "var(--muted)",
        font: { family: "'DM Sans'" },
        padding: 16,
      },
    },
  },
};

const STACKED_BAR_OPTIONS: ChartOptions<"bar"> = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      labels: {
        color: "var(--muted)",
        font: { family: "'DM Sans'" },
      },
    },
  },
  scales: {
    x: {
      stacked: true,
      grid: { color: "var(--border)" },
      ticks: { color: "var(--muted)", font: { family: "'DM Sans'" } },
    },
    y: {
      stacked: true,
      grid: { color: "var(--border)" },
      ticks: { color: "var(--muted)", font: { family: "'DM Sans'" } },
    },
  },
};

const STACKED_BAR_OPTIONS_H: ChartOptions<"bar"> = {
  ...STACKED_BAR_OPTIONS,
  indexAxis: 'y' as const,
};

export function formatChartData(response: any, chartType?: string) {
  const COLORS = [
    "#7c6dfa",
    "#38bdf8",
    "#34d399",
    "#fb923c",
    "#f472b6",
    "#a78bfa",
  ];

  // Check for chartData (camelCase), chart_data (snake_case) or ChartData (PascalCase)
  const rawData = response.chartData || response.chart_data || response.ChartData;
  
  if (rawData) {
    let resultData: any = null;
    if (rawData.labels && rawData.datasets) {
      resultData = {
        labels: rawData.labels,
        datasets: rawData.datasets.map((ds: any, i: number) => ({
          ...ds,
          data: ds.data || ds.values || [],
          backgroundColor: ds.backgroundColor || COLORS[i % COLORS.length] + "99",
          borderColor: ds.borderColor || COLORS[i % COLORS.length],
          borderWidth: ds.borderWidth || 1.5,
          borderRadius: ds.borderRadius || 6,
        })),
      };
    } else if (rawData.labels && (rawData.values || rawData.data)) {
      const values = rawData.values || rawData.data;
      // Derive a clean, short label from the data keys or chart type
      const dataKeys = response.data && Array.isArray(response.data) && response.data.length > 0
        ? Object.keys(response.data[0])
        : [];
      const valueKey = dataKeys.length >= 2 ? dataKeys[1] : null;
      const cleanLabel = valueKey 
        ? valueKey.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase())
        : (chartType || 'Value');
      resultData = {
        labels: rawData.labels,
        datasets: [
          {
            label: cleanLabel,
            data: values,
            backgroundColor: COLORS.map((c) => c + "99"),
            borderColor: COLORS,
            borderWidth: 1.5,
            borderRadius: 6,
          },
        ],
      };
    } else if (rawData.datasets) {
        resultData = rawData;
    }

    // Auto-pivot for stacked charts if data is flat (single dataset with multiple labels)
    // This transforms it into multiple datasets with a single label, which enables stacking.
    const isStacked = chartType === 'stacked-bar' || chartType === 'stacked_bar_vertical' || chartType === 'stacked_bar_horizontal';
    if (isStacked && resultData && resultData.datasets?.length === 1 && resultData.labels?.length > 1) {
       const originalLabels = resultData.labels;
       const originalData = resultData.datasets[0].data;
       const datasetLabel = resultData.datasets[0].label;
       
       resultData = {
         labels: [datasetLabel || "Total"], // Pivot to a single category
         datasets: originalLabels.map((label: string, i: number) => ({
           label: label,
           data: [originalData[i]],
           backgroundColor: COLORS[i % COLORS.length] + "99",
           borderColor: COLORS[i % COLORS.length],
           borderWidth: 1.5,
           borderRadius: 6,
         }))
       };
    }

    return resultData;
  }

  // 3. Fallback: Transform raw data array if present
  if (Array.isArray(response.data) && response.data.length) {
    const keys = Object.keys(response.data[0]);
    if (keys.length >= 2) {
      return {
        labels: response.data.map((r: any) => String(r[keys[0]])),
        datasets: [
          {
            label: keys[1],
            data: response.data.map((r: any) => Number(r[keys[1]]) || 0),
            backgroundColor: COLORS.map((c) => c + "99"),
            borderColor: COLORS,
            borderWidth: 1.5,
            borderRadius: 6,
          },
        ],
      };
    }
  }

  return null;
}

interface ChartRendererProps {
  type: ChartType;
  data: any;
}

export const ChartRenderer: React.FC<ChartRendererProps> = ({ type, data }) => {
  if (!data) return null;
  const isStackedV = type === "stacked-bar" || (type as string) === "stacked_bar_vertical";
  const isStackedH = (type as string) === "stacked_bar_horizontal";
  const opts: any = type === "pie" ? PIE_OPTIONS : isStackedV ? STACKED_BAR_OPTIONS : isStackedH ? STACKED_BAR_OPTIONS_H : CHART_OPTIONS;
  if (type === "line") return <Line data={data} options={opts} />;
  if (type === "pie") return <Pie data={data} options={opts} />;
  if (type === "scatter") return <Scatter data={data} options={opts} />;
  return <Bar data={data} options={opts} />;
};
