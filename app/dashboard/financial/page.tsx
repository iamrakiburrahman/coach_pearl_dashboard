"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { mockApi, FinancialStats, FinancialChartDataPoint, TransactionRecord } from "@/lib/mock-data";
import { fetchFinancialReports, fetchFinancialChartData, fetchTransactions } from "@/services/financialReports.service";
import StatCard from "@/components/ui/dashboardCard";
import { Button } from "@/components/ui/button";
import {
  MdFilterList,
  MdFileDownload,
  MdCalendarToday,
  MdKeyboardArrowDown,
  MdAttachMoney,
  MdAccountBalanceWallet,
  MdAutorenew,
  MdWarning,
  MdSearch,
  MdClose
} from "react-icons/md";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

export default function FinancialReportsPage() {
  const [loading, setLoading] = React.useState(true);
  const [searchQuery, setSearchQuery] = React.useState("");

  const { data: financialReportsResponse, isLoading: isReportsLoading } = useQuery({
    queryKey: ["financialReports"],
    queryFn: () => fetchFinancialReports(),
  });
  const { data: financialChartResponse, isLoading: isChartLoading } = useQuery({
    queryKey: ["financialChartData"],
    queryFn: () => fetchFinancialChartData(),
  });
  const { data: transactionsResponse, isLoading: isTransactionsLoading } = useQuery({
    queryKey: ["transactions", searchQuery],
    queryFn: () => fetchTransactions({ search: searchQuery }),
  });
  console.log(financialReportsResponse, "finalcial reports")
  console.log(financialChartResponse, "financial chart data")
  console.log(transactionsResponse, "transactions")
  const transactionsList = React.useMemo(() => {
    const responseData = transactionsResponse?.data;
    const results = responseData?.results || responseData?.data?.results;
    if (!Array.isArray(results)) return [];
    return results.map((tx: any) => ({
      id: tx.id?.split("-")[0]?.toUpperCase() || tx.id,
      date: new Date(tx.created_at).toLocaleDateString(),
      type: tx.transaction_type_display || "N/A",
      description: tx.description || "N/A",
      net: `$${tx.amount}`
    }));
  }, [transactionsResponse]);

  const formattedChartData = React.useMemo(() => {
    const responseData = financialChartResponse?.data;
    const payload = responseData?.series ? responseData : responseData?.data;
    if (!payload || !payload.series) return [];
    
    const { series, data } = payload;
    const length = series.session?.length || 6;
    const arr = [];
    for (let i = 0; i < length; i++) {
      arr.push({
        label: data?.[i]?.month_name?.slice(0, 3) || `M${i+1}`,
        subscription: series.subscription?.[i] || 0,
        payPerMinute: series.pay_per_minute?.[i] || 0,
        credit: series.credit?.[i] || 0,
        session: series.session?.[i] || 0
      });
    }
    return arr;
  }, [financialChartResponse]);

  const chartSummary = React.useMemo(() => {
    const responseData = financialChartResponse?.data;
    return responseData?.summary || responseData?.data?.summary || null;
  }, [financialChartResponse]);

  const yAxisConfig = React.useMemo(() => {
    if (!formattedChartData.length) {
      return {
        domain: [0, 100] as [number, number],
        ticks: [0, 20, 40, 60, 80, 100],
      };
    }

    let max = 0;
    for (const item of formattedChartData) {
      max = Math.max(
        max,
        Number(item.subscription) || 0,
        Number(item.payPerMinute) || 0,
        Number(item.credit) || 0,
        Number(item.session) || 0
      );
    }

    if (max <= 0) {
      return {
        domain: [0, 100] as [number, number],
        ticks: [0, 20, 40, 60, 80, 100],
      };
    }

    if (max <= 5) {
      return {
        domain: [0, 5] as [number, number],
        ticks: [0, 1, 2, 3, 4, 5],
      };
    }

    const rawMax = max * 1.15;
    const targetTicks = 5;
    const roughStep = rawMax / targetTicks;

    const exponent = Math.floor(Math.log10(roughStep));
    const magnitude = Math.pow(10, exponent);
    const fraction = roughStep / magnitude;

    let multiplier = 1;
    if (fraction > 5) {
      multiplier = 10;
    } else if (fraction > 2.5) {
      multiplier = 5;
    } else if (fraction > 1.25) {
      multiplier = 2;
    }

    const step = Math.max(1, multiplier * magnitude);
    const niceMax = Math.ceil(rawMax / step) * step;

    const ticks: number[] = [];
    for (let val = 0; val <= niceMax; val += step) {
      ticks.push(Math.round(val));
    }

    return {
      domain: [0, niceMax] as [number, number],
      ticks,
    };
  }, [formattedChartData]);

  const formatYAxisTick = React.useCallback((val: number) => {
    if (val === 0) return "0";
    if (val >= 1000000) {
      const m = val / 1000000;
      return Number.isInteger(m) ? `${m}M` : `${m.toFixed(1)}M`;
    }
    if (val >= 1000) {
      const k = val / 1000;
      return Number.isInteger(k) ? `${k}k` : `${k.toFixed(1)}k`;
    }
    return `${val}`;
  }, []);

  React.useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setLoading(false);
    }, 450);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div className="space-y-6 font-sans animate-in fade-in duration-300">

      {/* 4-Card Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Today's Revenue"
          value={isReportsLoading ? "..." : `$${financialReportsResponse?.data?.total_payment_today || "0.00"}`}
          valueColor="text-[#b08b5c] font-bold"
          icon={<MdAttachMoney className="w-6 h-6 text-blue-600" />}
          iconBg="bg-blue-50"
        />
        <StatCard
          title="Platform Earnings"
          value={isReportsLoading ? "..." : `$${financialReportsResponse?.data?.platform_earnings_today || "0.00"}`}
          valueColor="text-[#0da34c] font-bold"
          icon={<MdAccountBalanceWallet className="w-6 h-6 text-amber-600" />}
          iconBg="bg-amber-50"
        />
        <StatCard
          title="Pending Payouts"
          value={isReportsLoading ? "..." : `$${financialReportsResponse?.data?.total_pending_payouts_amount || "0.00"}`}
          valueColor="text-[#0f766e] font-bold"
          icon={<MdAutorenew className="w-6 h-6 text-emerald-600" />}
          iconBg="bg-emerald-50"
        />
        <StatCard
          title="Open Disputes"
          value={isReportsLoading ? "..." : String(financialReportsResponse?.data?.open_disputes_count ?? "0")}
          valueColor="text-[#c2410c] font-bold"
          icon={<MdWarning className="w-6 h-6 text-red-500 animate-pulse" />}
          iconBg="bg-red-50"
        />
      </div>

      {/* Main Filter & Recharts Card */}
      <div className="bg-white border border-border rounded-2xl p-6 shadow-sm space-y-6 flex flex-col">

        {/* Aggregated Totals Indicators Bar */}
        <div className="pt-2 flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-6">
          {/* Total Sum label */}
          <div className="shrink-0 self-start lg:self-auto">
            <span className="text-xl font-extrabold text-slate-900 tracking-tight">
              {chartSummary ? `Total : ${chartSummary.grand_total_display}` : "Total : $0"}
            </span>
          </div>

          {/* Category indicators progress values */}
          <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {/* Subscription */}
            <div className="flex flex-col">
              <div className="w-full h-1 bg-amber-400 rounded-full mb-2" />
              <p className="text-[11px] font-semibold text-[#6D6D6D] uppercase tracking-wide">Subscription</p>
              <p className="text-xl font-bold text-slate-800 mt-0.5">{chartSummary?.subscription?.total_display || "$0"}</p>
            </div>

            {/* Pay Per Minute */}
            <div className="flex flex-col">
              <div className="w-full h-1 bg-indigo-500 rounded-full mb-2" />
              <p className="text-[11px] font-semibold text-[#6D6D6D] uppercase tracking-wide">Pay Per Minute</p>
              <p className="text-xl font-bold text-slate-800 mt-0.5">{chartSummary?.pay_per_minute?.total_display || "$0"}</p>
            </div>

            {/* Credit */}
            <div className="flex flex-col">
              <div className="w-full h-1 bg-rose-500 rounded-full mb-2" />
              <p className="text-[11px] font-semibold text-[#6D6D6D] uppercase tracking-wide">Credit</p>
              <p className="text-xl font-bold text-slate-800 mt-0.5">{chartSummary?.credit?.total_display || "$0"}</p>
            </div>

            {/* Session */}
            <div className="flex flex-col">
              <div className="w-full h-1 bg-[#06b6d4] rounded-full mb-2" />
              <p className="text-[11px] font-semibold text-[#6D6D6D] uppercase tracking-wide">Session</p>
              <p className="text-xl font-bold text-slate-800 mt-0.5">{chartSummary?.session?.total_display || "$0"}</p>
            </div>
          </div>
        </div>

        {/* Recharts Area Chart */}
        <div className="w-full h-80 pt-4">
          {isChartLoading ? (
            <div className="w-full h-full bg-zinc-50 border border-dashed border-border rounded-xl flex items-center justify-center text-[#6D6D6D] text-sm animate-pulse">
              Loading Recharts dataset...
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={formattedChartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSub" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity="0.25" />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity="0.0" />
                  </linearGradient>
                  <linearGradient id="colorPpm" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity="0.25" />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity="0.0" />
                  </linearGradient>
                  <linearGradient id="colorCred" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity="0.25" />
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity="0.0" />
                  </linearGradient>
                  <linearGradient id="colorSess" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity="0.25" />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                <CartesianGrid strokeDasharray="4 4" stroke="#f1f5f9" vertical={false} />

                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontFamily: '"Segoe UI", sans-serif', fill: "#6d6d6d", fontSize: 11 }}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={formatYAxisTick}
                  tick={{ fontFamily: '"Segoe UI", sans-serif', fill: "#6d6d6d", fontSize: 11 }}
                  domain={yAxisConfig.domain}
                  ticks={yAxisConfig.ticks}
                />

                <Tooltip
                  contentStyle={{
                    fontFamily: '"Segoe UI", sans-serif',
                    fontSize: "12px",
                    borderRadius: "12px",
                    borderColor: "#e2e8e2",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.05)"
                  }}
                  formatter={(val) => [`$${Number(val).toLocaleString()}`]}
                />

                <Area
                  type="monotone"
                  dataKey="subscription"
                  stroke="#f59e0b"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorSub)"
                  dot={{ r: 4, fill: "#f59e0b", stroke: "#ffffff", strokeWidth: 1.5 }}
                />
                <Area
                  type="monotone"
                  dataKey="payPerMinute"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorPpm)"
                  dot={{ r: 4, fill: "#6366f1", stroke: "#ffffff", strokeWidth: 1.5 }}
                />
                <Area
                  type="monotone"
                  dataKey="credit"
                  stroke="#f43f5e"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorCred)"
                  dot={{ r: 4, fill: "#f43f5e", stroke: "#ffffff", strokeWidth: 1.5 }}
                />
                <Area
                  type="monotone"
                  dataKey="session"
                  stroke="#06b6d4"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorSess)"
                  dot={{ r: 4, fill: "#06b6d4", stroke: "#ffffff", strokeWidth: 1.5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Transaction History Card */}
      <div className="bg-white border border-border rounded-2xl shadow-sm overflow-hidden flex flex-col">
        <div className="px-6 pt-6 pb-2">
          <h2 className="text-lg font-bold text-slate-800">Transaction</h2>
        </div>

        {/* Search Input Bar for Ledger */}
        <div className="px-6 py-4 flex max-w-md">
          <div className="relative w-full">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <MdSearch className="w-5 h-5 text-foreground/50" />
            </span>
            <input
              type="text"
              placeholder="Search transactions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#f8faf8] border border-border rounded-xl pl-10 pr-4 py-2 text-[14px] text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-foreground/50 hover:text-foreground"
              >
                <MdClose className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Ledger Table */}
        <div className="overflow-x-auto">
          {isTransactionsLoading ? (
            <div className="px-6 py-8 space-y-3 animate-pulse">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-10 bg-zinc-50 rounded" />
              ))}
            </div>
          ) : transactionsList.length === 0 ? (
            <div className="text-center py-10 text-[#6D6D6D]/80">No transactions match your search</div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-50 border-b border-border text-[13px] font-semibold text-[#6D6D6D] tracking-wide">
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Description</th>
                  <th className="px-6 py-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-[14px]">
                {transactionsList.map((tx) => (
                  <tr key={tx.id} className="hover:bg-zinc-50/50 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-800">{tx.id}</td>
                    <td className="px-6 py-4 text-[#6D6D6D] whitespace-nowrap">{tx.date}</td>
                    <td className="px-6 py-4 font-medium text-slate-800 whitespace-nowrap">{tx.type}</td>
                    <td className="px-6 py-4 text-slate-600 text-xs">{tx.description}</td>
                    <td className="px-6 py-4 text-slate-850 font-bold text-right text-[#0da34c]">{tx.net}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
