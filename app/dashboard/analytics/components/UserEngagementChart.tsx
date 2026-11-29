"use client";

import * as React from "react";
import {
  RadialBarChart,
  RadialBar,
  PolarAngleAxis,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from "recharts";

export interface EngagementDataItem {
  name: string;
  value: number;
  count?: number;
  fill: string;
}

interface UserEngagementChartProps {
  data: EngagementDataItem[];
  totalUsers?: number | string;
  isLoading?: boolean;
}

export default function UserEngagementChart({
  data = [],
  totalUsers = "0",
  isLoading = false,
}: UserEngagementChartProps) {
  const numericTotal = Number(totalUsers) || 0;

  // Find individual counts for the legend
  const inactiveItem = data.find((d) => d.name.toLowerCase().includes("inactive"));
  const monthlyItem = data.find((d) => d.name.toLowerCase() === "monthly");
  const weeklyItem = data.find((d) => d.name.toLowerCase() === "weekly");
  const dailyItem = data.find((d) => d.name.toLowerCase() === "daily");

  const inactiveCount = inactiveItem?.count ?? inactiveItem?.value ?? 0;
  const monthlyCount = monthlyItem?.count ?? monthlyItem?.value ?? 0;
  const weeklyCount = weeklyItem?.count ?? weeklyItem?.value ?? 0;
  const dailyCount = dailyItem?.count ?? dailyItem?.value ?? 0;

  return (
    <div className="bg-white border border-border p-6 rounded-2xl shadow-sm flex flex-col justify-between">
      <div className="mb-4">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
          Statistics
        </span>
        <h3 className="text-base font-bold text-slate-800 font-sans">
          User Engagement
        </h3>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center flex-1 animate-pulse">
          <div className="h-60 w-full flex items-center justify-center">
            <div className="w-40 h-40 rounded-full border-4 border-zinc-200 border-dashed" />
          </div>
          <div className="space-y-4 pl-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-4 bg-zinc-200 rounded w-24" />
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center flex-1">
          {/* Radial Chart Container */}
          <div className="h-60 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart
                cx="50%"
                cy="50%"
                innerRadius="30%"
                outerRadius="100%"
                barSize={10}
                data={data}
                startAngle={90}
                endAngle={-270}
              >
                <PolarAngleAxis
                  type="number"
                  domain={[0, numericTotal > 0 ? numericTotal : 100]}
                  angleAxisId={0}
                  tick={false}
                />
                <RadialBar background dataKey="value" cornerRadius={10} />
                <RechartsTooltip
                  formatter={(val: any, name: any) => [`${val} Users`, name]}
                  contentStyle={{
                    fontFamily: '"Segoe UI", sans-serif',
                    borderRadius: "12px",
                    border: "1px solid #e2e8e2",
                    fontSize: "12px",
                  }}
                />
              </RadialBarChart>
            </ResponsiveContainer>

            {/* Center Text Indicator */}
            <div className="absolute inset-0 flex flex-col justify-center items-center pointer-events-none">
              <span className="text-3xl font-extrabold text-slate-800">
                {totalUsers}
              </span>
              <span className="text-[11px] font-bold text-slate-400">Total</span>
            </div>
          </div>

          {/* Legend list block */}
          <div className="space-y-3 pl-4 text-xs font-semibold text-slate-500">
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5">
                <span className="w-3.5 h-3.5 bg-[#95a8b9] rounded-full block shrink-0" />
                <span>Inactive users</span>
              </div>
              <span className="font-bold text-slate-700">{inactiveCount}</span>
            </div>
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5">
                <span className="w-3.5 h-3.5 bg-[#d87a66] rounded-full block shrink-0" />
                <span>Monthly</span>
              </div>
              <span className="font-bold text-slate-700">{monthlyCount}</span>
            </div>
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5">
                <span className="w-3.5 h-3.5 bg-[#f0b85d] rounded-full block shrink-0" />
                <span>Weekly</span>
              </div>
              <span className="font-bold text-slate-700">{weeklyCount}</span>
            </div>
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5">
                <span className="w-3.5 h-3.5 bg-[#b5894b] rounded-full block shrink-0" />
                <span>Daily</span>
              </div>
              <span className="font-bold text-slate-700">{dailyCount}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
