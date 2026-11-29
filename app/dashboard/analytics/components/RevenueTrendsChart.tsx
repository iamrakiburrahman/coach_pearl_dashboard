"use client";

import * as React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  ResponsiveContainer,
} from "recharts";

interface RevenueDataItem {
  name: string;
  Revenue: number;
}

interface RevenueTrendsChartProps {
  data: RevenueDataItem[];
  isLoading: boolean;
  filter: string;
  onFilterChange: (val: string) => void;
}

export default function RevenueTrendsChart({
  data,
  isLoading,
  filter,
  onFilterChange,
}: RevenueTrendsChartProps) {
  return (
    <div className="bg-white border border-border p-6 rounded-2xl shadow-sm flex flex-col justify-between">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-base font-bold text-slate-800 font-sans">
          Revenue Trends
        </h3>

        {/* Duration Filter Dropdown */}
        {/* <select
          value={filter}
          onChange={(e) => onFilterChange(e.target.value)}
          className="bg-[#f8faf8] border border-border rounded-lg px-2.5 py-1 text-xs font-semibold text-[#6D6D6D] cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#0da34c]"
        >
          <option value="Last 6 month">Last 6 month</option>
          <option value="Last 12 month">Last 12 month</option>
        </select> */}
      </div>

      {isLoading ? (
        <div className="h-64 w-full bg-slate-50 border border-border rounded-xl flex items-center justify-center text-xs text-slate-400 animate-pulse">
          Loading Revenue Trends...
        </div>
      ) : data.length === 0 ? (
        <div className="h-64 w-full flex flex-col items-center justify-center border border-dashed border-border rounded-xl">
          <p className="text-xs text-slate-400 font-medium font-sans">
            No revenue trend data available.
          </p>
        </div>
      ) : (
        <div className="h-64 w-full text-xs">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#6D6D6D" }}
              />
              <Bar
                dataKey="Revenue"
                fill="#8bd87a"
                radius={[10, 10, 10, 10]}
                background={{ fill: "#f3f4f3", radius: 10 }}
                barSize={14}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Bottom revenue indicators */}
      <div className="pt-4 border-t border-zinc-100 mt-4 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-[#6D6D6D]">
            <span className="w-2 h-2 rounded-full bg-[#8bd87a] block" />
            <span>Revenue</span>
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-extrabold text-slate-800">2.4K</span>
            <span className="bg-emerald-50 text-[#0da34c] text-[10px] font-bold px-1.5 py-0.5 rounded">
              +4.0%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
