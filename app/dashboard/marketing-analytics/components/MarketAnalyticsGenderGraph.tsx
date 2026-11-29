"use client";

import * as React from "react";
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from "recharts";

export interface GenderGroupItem {
  label: string;
  male?: number;
  female?: number;
  count?: number;
  value?: number;
}

interface MarketAnalyticsGenderGraphProps {
  data?: GenderGroupItem[] | null;
  isLoading?: boolean;
}

const GENDER_COLOR_MAP: Record<string, string> = {
  male: "#53c389",
  female: "#528c5a",
  other: "#a1a1fe",
};

export default function MarketAnalyticsGenderGraph({
  data,
  isLoading = false,
}: MarketAnalyticsGenderGraphProps) {
  // Format dataset safely handling null, empty arrays, or varying response schemas
  const formattedData = React.useMemo(() => {
    if (!data || !Array.isArray(data) || data.length === 0) {
      return [];
    }
    return data.map((item) => ({
      label: item.label || "Unknown",
      male: typeof item.male === "number" ? item.male : undefined,
      female: typeof item.female === "number" ? item.female : undefined,
      count: typeof item.count === "number" ? item.count : Number(item.value ?? 0),
    }));
  }, [data]);

  // Determine if data has male/female split bars or single count bar per label
  const isSplitGender = React.useMemo(() => {
    return formattedData.some((item) => item.male !== undefined || item.female !== undefined);
  }, [formattedData]);

  return (
    <div className="flex flex-col space-y-3">
      <h3 className="text-lg font-sans font-bold text-slate-800">Gender</h3>

      {isLoading ? (
        <div className="h-64 w-full bg-[#f8faf8] border border-dashed border-border rounded-xl flex items-center justify-center text-[#6D6D6D] text-xs animate-pulse font-sans">
          Loading Gender Distribution...
        </div>
      ) : formattedData.length === 0 ? (
        <div className="h-64 w-full bg-[#f8faf8] border border-dashed border-border rounded-xl flex flex-col items-center justify-center text-[#6D6D6D] text-xs font-sans">
          <span>No gender distribution data available.</span>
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
                {isSplitGender ? (
                  <>
                    <Bar
                      dataKey="male"
                      name="Male"
                      fill="#53c389"
                      background={{ fill: "#f8faf8" }}
                      radius={4}
                    />
                    <Bar
                      dataKey="female"
                      name="Female"
                      fill="#528c5a"
                      background={{ fill: "#f8faf8" }}
                      radius={4}
                    />
                  </>
                ) : (
                  <Bar
                    dataKey="count"
                    name="Count"
                    background={{ fill: "#f8faf8" }}
                    radius={4}
                  >
                    {formattedData.map((entry, index) => {
                      const key = entry.label?.toLowerCase() || "";
                      const fill = GENDER_COLOR_MAP[key] || "#a1a1fe";
                      return <Cell key={`gender-cell-${index}`} fill={fill} />;
                    })}
                  </Bar>
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Gender custom centered legends */}
          <div className="flex items-center justify-center gap-4 text-xs text-[#6D6D6D]">
            {isSplitGender ? (
              <>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 bg-[#53c389] rounded-sm shrink-0" />
                  <span className="font-semibold">Male</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 bg-[#528c5a] rounded-sm shrink-0" />
                  <span className="font-semibold">Female</span>
                </div>
              </>
            ) : (
              formattedData.map((item, idx) => {
                const key = item.label?.toLowerCase() || "";
                const fill = GENDER_COLOR_MAP[key] || "#a1a1fe";
                return (
                  <div key={item.label || idx} className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-sm shrink-0"
                      style={{ backgroundColor: fill }}
                    />
                    <span className="font-semibold">{item.label}</span>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}
    </div>
  );
}
