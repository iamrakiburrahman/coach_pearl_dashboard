"use client";

import * as React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from "recharts";

export interface AgeGroupItem {
  label: string;
  count?: number;
  value?: number;
}

interface MarketAnalyticsAgeGraphProps {
  data?: AgeGroupItem[] | null;
  isLoading?: boolean;
}

export default function MarketAnalyticsAgeGraph({
  data,
  isLoading = false,
}: MarketAnalyticsAgeGraphProps) {
  // Format dataset cleanly handling null, empty, or alternate keys
  const formattedData = React.useMemo(() => {
    if (!data || !Array.isArray(data) || data.length === 0) {
      return [];
    }
    return data.map((item) => ({
      label: item.label || "Unknown",
      count: typeof item.count === "number" ? item.count : Number(item.value ?? 0),
    }));
  }, [data]);

  return (
    <div className="flex flex-col space-y-3">
      <h3 className="text-lg font-sans font-bold text-slate-800">Age</h3>

      {isLoading ? (
        <div className="h-64 w-full bg-[#f8faf8] border border-dashed border-border rounded-xl flex items-center justify-center text-[#6D6D6D] text-xs animate-pulse font-sans">
          Loading Age Distribution...
        </div>
      ) : formattedData.length === 0 ? (
        <div className="h-64 w-full bg-[#f8faf8] border border-dashed border-border rounded-xl flex flex-col items-center justify-center text-[#6D6D6D] text-xs font-sans">
          <span>No age distribution data available.</span>
        </div>
      ) : (
        <>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={formattedData}
                margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#f1f5f9"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fontFamily: '"Segoe UI", sans-serif',
                    fill: "#6d6d6d",
                    fontSize: 11,
                  }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                  tick={{
                    fontFamily: '"Segoe UI", sans-serif',
                    fill: "#6d6d6d",
                    fontSize: 11,
                  }}
                />
                <RechartsTooltip
                  contentStyle={{
                    fontFamily: '"Segoe UI", sans-serif',
                    borderRadius: "12px",
                    border: "1px solid #e2e8e2",
                  }}
                />
                <Bar
                  dataKey="count"
                  name="Users"
                  fill="#a1a1fe"
                  background={{ fill: "#f8faf8" }}
                  radius={4}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Age Custom centered legend */}
          <div className="flex items-center justify-center gap-2 text-xs text-[#6D6D6D]">
            <span className="w-3 h-3 bg-[#a1a1fe] rounded-sm shrink-0" />
            <span className="font-semibold">Age Group Count</span>
          </div>
        </>
      )}
    </div>
  );
}
