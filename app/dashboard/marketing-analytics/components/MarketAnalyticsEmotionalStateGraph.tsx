"use client";

import * as React from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from "recharts";

export interface EmotionalStateItem {
  label: string;
  count?: number;
  value?: number;
}

interface MarketAnalyticsEmotionalStateGraphProps {
  data?: EmotionalStateItem[] | null;
  isLoading?: boolean;
}

const EMOTIONAL_COLORS = [
  "#8c7dff", // purple/blue
  "#ff8d85", // pink/red
  "#3cbcd8", // cyan
  "#ffa746", // orange
  "#60cf8c", // green
  "#9c6ce1", // violet
];

export default function MarketAnalyticsEmotionalStateGraph({
  data,
  isLoading = false,
}: MarketAnalyticsEmotionalStateGraphProps) {
  const formattedData = React.useMemo(() => {
    if (!data || !Array.isArray(data) || data.length === 0) {
      return [];
    }
    const total = data.reduce(
      (sum, item) => sum + Number(item.count ?? item.value ?? 0),
      0
    );

    return data.map((item, idx) => {
      const count = Number(item.count ?? item.value ?? 0);
      const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
      return {
        name: item.label || `State ${idx + 1}`,
        count,
        value: count > 0 ? count : 1,
        percentage,
        color: EMOTIONAL_COLORS[idx % EMOTIONAL_COLORS.length],
      };
    });
  }, [data]);

  const renderCustomPieLabel = ({
    cx,
    cy,
    midAngle,
    outerRadius,
    percent,
  }: any) => {
    const RADIAN = Math.PI / 180;
    const radius = outerRadius + 22;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    const pctVal = Math.round(percent * 100);
    if (pctVal === 0) return null;

    return (
      <text
        x={x}
        y={y}
        fill="#6D6D6D"
        textAnchor={x > cx ? "start" : "end"}
        dominantBaseline="central"
        className="text-xs font-semibold font-sans"
      >
        {`${pctVal}%`}
      </text>
    );
  };

  if (isLoading) {
    return (
      <div className="h-72 w-full bg-[#f8faf8] border border-dashed border-border rounded-xl flex items-center justify-center text-[#6D6D6D] text-xs animate-pulse font-sans">
        Loading Emotional States...
      </div>
    );
  }

  if (formattedData.length === 0) {
    return (
      <div className="h-72 w-full bg-[#f8faf8] border border-dashed border-border rounded-xl flex flex-col items-center justify-center text-[#6D6D6D] text-xs font-sans">
        <span>No emotional state data available.</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row items-center justify-center gap-12 py-4 border-b border-border pb-8">
      {/* Legend on the Left */}
      <div className="space-y-3.5 w-64 text-sm font-sans">
        {formattedData.map((item) => (
          <div key={item.name} className="flex items-center gap-3 text-[#6D6D6D]">
            <span
              className="w-3 h-3 rounded-full shrink-0"
              style={{ backgroundColor: item.color }}
            />
            <span className="font-semibold text-slate-700">
              {item.name} ({item.count})
            </span>
          </div>
        ))}
      </div>

      {/* Donut Chart in Center/Right */}
      <div className="h-72 w-[450px] relative flex items-center justify-center shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart style={{ outline: "none" }}>
            <RechartsTooltip
              contentStyle={{
                fontFamily: '"Segoe UI", sans-serif',
                borderRadius: "12px",
                border: "1px solid #e2e8e2",
              }}
            />
            <Pie
              data={formattedData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={2}
              dataKey="value"
              labelLine={true}
              label={renderCustomPieLabel}
              style={{ outline: "none" }}
            >
              {formattedData.map((entry) => (
                <Cell
                  key={`cell-${entry.name}`}
                  fill={entry.color}
                  style={{ outline: "none" }}
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
