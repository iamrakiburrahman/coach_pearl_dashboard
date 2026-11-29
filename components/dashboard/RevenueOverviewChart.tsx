/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import * as React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export interface ChartDataItem {
  month: string;
  year?: number;
  revenue: number;
}

export interface ThisMonthOverview {
  monthly_revenue?: number;
  platform_fees?: number;
  platform_fee_percentage?: number;
  net_earnings?: number;
}

export interface RevenueOverviewApiData {
  chart_data?: ChartDataItem[];
  this_month?: ThisMonthOverview;
}

interface RevenueOverviewChartProps {
  revenue?: RevenueOverviewApiData | ChartDataItem[] | any;
}

export default function RevenueOverviewChart({ revenue }: RevenueOverviewChartProps) {
  const chartData: ChartDataItem[] = Array.isArray(revenue?.chart_data)
    ? revenue.chart_data
    : Array.isArray(revenue)
    ? revenue
    : [];

  const thisMonth: ThisMonthOverview = revenue?.this_month || {};
  const monthlyRevenue = thisMonth?.monthly_revenue ?? 0;
  const platformFees = thisMonth?.platform_fees ?? 0;
  const feePercentage = thisMonth?.platform_fee_percentage ?? 0;
  const netEarnings = thisMonth?.net_earnings ?? 0;

  return (
    <div className="bg-white border border-border p-6 rounded-2xl shadow-sm flex flex-col justify-between min-h-[360px] font-sans">
      <div className="flex flex-col h-full justify-between">
        <h2 className="text-lg font-bold text-slate-900 mb-2">Revenue Overview</h2>

        {/* Recharts Area Graph */}
        <div className="w-full h-44 mt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData.map((r) => ({
                month: r.month,
                revenue: Number(r.revenue || 0),
              }))}
              margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
            >
              <defs>
                <linearGradient id="recharts-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0DA34C" stopOpacity="0.3" />
                  <stop offset="95%" stopColor="#0DA34C" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="4 4" stroke="#f1f5f9" vertical={false} />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fontFamily: '"Segoe UI", sans-serif', fill: "#6d6d6d", fontSize: 11 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tickFormatter={(val) => (val === 0 ? "0" : `$${val}`)}
                tick={{ fontFamily: '"Segoe UI", sans-serif', fill: "#6d6d6d", fontSize: 11 }}
              />
              <Tooltip
                contentStyle={{
                  fontFamily: '"Segoe UI", sans-serif',
                  fontSize: "12px",
                  borderRadius: "12px",
                  borderColor: "#e2e8e2",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                }}
                formatter={(value) => [`$${Number(value).toLocaleString()}`, "Revenue"]}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#0DA34C"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#recharts-grad)"
                dot={{ r: 4.5, fill: "#0DA34C", stroke: "#ffffff", strokeWidth: 2 }}
                activeDot={{ r: 6.5, fill: "#0DA34C", stroke: "#ffffff", strokeWidth: 2.5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Breakdown Stats */}
      <div className="grid grid-cols-3 gap-2 border-t border-border pt-4 mt-4 text-center">
        <div>
          <p className="text-xs text-[#6D6D6D]">Monthly Revenue</p>
          <p className="text-base font-bold text-amber-600 mt-0.5">
            ${monthlyRevenue.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#6D6D6D]">Platform Fees ({feePercentage}%)</p>
          <p className="text-base font-bold text-slate-800 mt-0.5">
            {platformFees < 0 ? `-$${Math.abs(platformFees).toLocaleString()}` : `$${platformFees.toLocaleString()}`}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#6D6D6D]">Net Earnings</p>
          <p className="text-base font-bold text-[#0da34c] mt-0.5">
            ${netEarnings.toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
}
