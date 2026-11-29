"use client";

import * as React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface RetentionDataItem {
  name: string;
  Retention: number;
}

interface UserRetentionChartProps {
  data: RetentionDataItem[];
  filter: string;
  onFilterChange: (val: string) => void;
}

export default function UserRetentionChart({
  data,
  filter,
  onFilterChange,
}: UserRetentionChartProps) {
  return (
    <div className="bg-white border border-border p-6 rounded-2xl shadow-sm flex flex-col justify-between">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-base font-bold text-slate-800 font-sans">
          User Retention
        </h3>
        <select
          value={filter}
          onChange={(e) => onFilterChange(e.target.value)}
          className="bg-[#f8faf8] border border-border rounded-lg px-2.5 py-1 text-xs font-semibold text-[#6D6D6D] cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#0da34c]"
        >
          <option value="Last 6 month">Last 6 month</option>
          <option value="Last 12 month">Last 12 month</option>
        </select>
      </div>

      {!data || data.length === 0 ? (
        <div className="h-64 w-full flex items-center justify-center border border-dashed border-border rounded-xl text-xs text-slate-400 font-sans">
          No retention data available.
        </div>
      ) : (
        <div className="h-64 w-full text-xs">
          <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#6D6D6D" }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#6D6D6D" }}
            />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="Retention"
              stroke="#dcb232"
              strokeWidth={2}
              dot={{ fill: "#dcb232", stroke: "#fff", strokeWidth: 2, r: 5 }}
              activeDot={{ r: 7 }}
            />
          </LineChart>
        </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
