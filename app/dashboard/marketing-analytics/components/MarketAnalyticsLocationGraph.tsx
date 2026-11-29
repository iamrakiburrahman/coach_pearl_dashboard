"use client";

import * as React from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from "recharts";

export interface LocationItem {
  location?: string;
  name?: string;
  percentage?: number;
  count?: number;
  value?: number;
}

interface MarketAnalyticsLocationGraphProps {
  data?: LocationItem[] | null;
  isLoading?: boolean;
}

const LOCATION_PALETTE = [
  "#8c7dff", // purple/blue
  "#ff8d85", // pink
  "#3cbcd8", // cyan
  "#ffa746", // orange
  "#4e7ef6", // blue
  "#60cf8c", // green
  "#9c6ce1", // violet
  "#ff6c6c", // red
  "#38bdf8", // sky blue
  "#2563eb", // blue
];

export default function MarketAnalyticsLocationGraph({
  data,
  isLoading = false,
}: MarketAnalyticsLocationGraphProps) {
  const formattedData = React.useMemo(() => {
    if (!data || !Array.isArray(data) || data.length === 0) {
      return [];
    }

    const totalCount = data.reduce(
      (sum, item) => sum + Number(item.count ?? item.value ?? 0),
      0
    );

    return data.map((item, idx) => {
      const name = item.location || item.name || `Location ${idx + 1}`;
      const count = Number(item.count ?? item.value ?? 0);
      const percentage =
        typeof item.percentage === "number"
          ? item.percentage
          : totalCount > 0
          ? Math.round((count / totalCount) * 100)
          : 0;

      return {
        name,
        count,
        percentage: Number(percentage.toFixed(2)),
        value: count > 0 ? count : percentage > 0 ? percentage : 1,
        color: LOCATION_PALETTE[idx % LOCATION_PALETTE.length],
      };
    });
  }, [data]);

  const renderLocationLabel = ({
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
        Loading Location Analysis...
      </div>
    );
  }

  if (formattedData.length === 0) {
    return (
      <div className="h-72 w-full bg-[#f8faf8] border border-dashed border-border rounded-xl flex flex-col items-center justify-center text-[#6D6D6D] text-xs font-sans">
        <span>No location distribution data available.</span>
      </div>
    );
  }

  return (
    <div className="border-t border-border/80 pt-6 flex flex-col space-y-3">
      <h3 className="text-xl font-sans font-bold text-slate-800">Location</h3>

      <div className="flex flex-col md:flex-row items-center justify-center gap-12 py-4">
        {/* Location Donut Pie Chart */}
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
                label={renderLocationLabel}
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

        {/* Location Legend list on the right */}
        <div className="space-y-3 w-64 text-sm font-sans">
          {formattedData.map((loc) => (
            <div key={loc.name} className="flex items-center gap-3 text-[#6D6D6D]">
              <span
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: loc.color }}
              />
              <span className="font-semibold text-slate-700">
                {loc.name} ({loc.percentage}%)
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
