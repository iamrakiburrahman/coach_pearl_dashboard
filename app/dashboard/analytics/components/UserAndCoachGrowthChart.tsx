"use client";

import * as React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface GrowthDataItem {
  name: string;
  Users: number;
  Coach: number;
}

interface UserAndCoachGrowthChartProps {
  data: GrowthDataItem[];
  isLoading: boolean;
}

export default function UserAndCoachGrowthChart({
  data,
  isLoading,
}: UserAndCoachGrowthChartProps) {
  return (
    <div className="lg:col-span-2 bg-white border border-border p-6 rounded-2xl shadow-sm flex flex-col justify-between">
      <h3 className="text-base font-bold text-slate-800 mb-6 font-sans">
        User and Coach Growth
      </h3>

      {isLoading ? (
        <div className="h-80 w-full bg-slate-50 border border-border rounded-xl flex items-center justify-center text-xs text-slate-400 animate-pulse">
          Loading Growth Data...
        </div>
      ) : data.length === 0 ? (
        <div className="h-80 w-full flex flex-col items-center justify-center border border-dashed border-border rounded-xl">
          <p className="text-xs text-slate-400 font-medium font-sans">
            No growth data available.
          </p>
        </div>
      ) : (
        <>
          <div className="h-80 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#6D6D6D", fontWeight: "semibold" }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#6D6D6D" }}
                />
                <Tooltip cursor={{ fill: "transparent" }} />
                <Bar
                  dataKey="Coach"
                  stackId="a"
                  fill="#7a693c"
                  barSize={12}
                />
                <Bar
                  dataKey="Users"
                  stackId="a"
                  fill="#0da34c"
                  radius={[10, 10, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 mt-4 text-xs font-semibold text-slate-600">
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 bg-[#0da34c] rounded-md block shrink-0" />
              <span>Users</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 bg-[#7a693c] rounded-md block shrink-0" />
              <span>Coach</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
