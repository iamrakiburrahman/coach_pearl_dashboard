"use client";

import * as React from "react";
import StatCard from "@/components/ui/dashboardCard";
import {
  MdPeople,
  MdTrendingUp,
  MdAccessTime,
  MdAttachMoney,
} from "react-icons/md";
import { useQuery } from "@tanstack/react-query";
import {
  fetchMarketAnalyticsGrowth,
  fetchMarketAnalyticsRevenueTrend,
  fetchMarketAnalyticsAnalyticsStats,
  fetchCoachesPerformance,
} from "@/services/analyticsInsights.service";

import {
  UserAndCoachGrowthChart,
  RevenueTrendsChart,
  UserRetentionChart,
  UserEngagementChart,
  ConversationTrackingFunnel,
  CoachPerformancePreviewCard,
  TopCoachAnylyticsInsights,
} from "./components";

export default function AnalyticsAndInsightsPage() {
  const [activeView, setActiveView] = React.useState<"dashboard" | "performance">("dashboard");
  const [searchQuery, setSearchQuery] = React.useState("");

  // Dropdown filter selections
  const [revenueFilter, setRevenueFilter] = React.useState("Last 6 month");
  const [retentionFilter, setRetentionFilter] = React.useState("Last 6 month");

  // Fetch Market Analytics Growth API using TanStack Query
  const { data: growthResponse, isLoading: growthLoading } = useQuery({
    queryKey: ["marketAnalyticsGrowth"],
    queryFn: () => fetchMarketAnalyticsGrowth(),
  });

  // Fetch Market Analytics Revenue Trend API using TanStack Query
  const { data: revenueTrendResponse, isLoading: revenueTrendLoading } = useQuery({
    queryKey: ["marketAnalyticsRevenueTrend", revenueFilter],
    queryFn: () => fetchMarketAnalyticsRevenueTrend({ filter: revenueFilter }),
  });

  // Fetch Market Analytics Analytics Stats API using TanStack Query
  const { data: analyticsStatsResponse, isLoading: analyticsStatsLoading } = useQuery({
    queryKey: ["marketAnalyticsAnalyticsStats"],
    queryFn: () => fetchMarketAnalyticsAnalyticsStats(),
  });

  // Fetch Coaches Performance API using TanStack Query
  const { data: coachesPerformanceResponse, isLoading: coachesPerformanceLoading } = useQuery({
    queryKey: ["coachesPerformance", searchQuery],
    queryFn: () => fetchCoachesPerformance({ search: searchQuery }),
  });

  const analyticsStatsData = analyticsStatsResponse?.data;

  // Extract top_coaches from API response safely
  const topCoachesList = React.useMemo(() => {
    const apiTopCoaches = analyticsStatsData?.top_coaches;
    if (Array.isArray(apiTopCoaches)) {
      return apiTopCoaches.map((c: any, idx: number) => ({
        id: String(c.id || `coach-${idx}`),
        name: c.name || c.full_name || "Unknown Coach",
        avatar: c.avatar || null,
        rating: c.rating ?? 0,
        sessions: c.sessions_display || `${c.sessions ?? 0} Sessions`,
        earnings: c.earnings_display || `$${c.earnings ?? 0}`,
        rankDisplay: c.rank_display || (c.rank === 1 ? "1st" : c.rank === 2 ? "2nd" : c.rank === 3 ? "3rd" : `#${c.rank || idx + 1}`),
        rank: c.rank || idx + 1,
      }));
    }
    return [];
  }, [analyticsStatsData]);

  // Extract coaches array for full performance ledger table
  const performanceCoachesList = React.useMemo(() => {
    const rawData = coachesPerformanceResponse?.data;
    const list = Array.isArray(rawData)
      ? rawData
      : Array.isArray(rawData?.results)
        ? rawData.results
        : Array.isArray(rawData?.coaches)
          ? rawData.coaches
          : Array.isArray(rawData?.data)
            ? rawData.data
            : null;

    if (list && Array.isArray(list)) {
      return list.map((item: any, idx: number) => ({
        id: String(item.id || `perf-coach-${idx}`),
        name: item.name || item.coach_name || item.full_name || "Unknown Coach",
        specialty: item.specialty || item.title || "N/A",
        plan: item.plan || item.plan_name || "N/A",
        sessions: item.sessions ?? item.total_sessions ?? 0,
        rating: item.rating ?? item.avg_rating ?? 0,
        earnings: item.earnings_display || (typeof item.earnings === "number" ? `$${item.earnings}` : item.earnings) || "$0",
        avatar: item.avatar || null,
      }));
    }

    return [];
  }, [coachesPerformanceResponse]);

  // User & Coach Growth Dataset mapping
  const growthApiData = growthResponse?.data;
  const growthChartData = React.useMemo(() => {
    if (!growthApiData) return [];

    if (typeof growthApiData === "object" && !Array.isArray(growthApiData)) {
      const entries = Object.entries(growthApiData);
      if (entries.length > 0) {
        return entries.map(([key, val]: [string, any]) => {
          const name = val?.month_name || key.split(" ")[0] || key;
          const users = Number(val?.users ?? val?.user ?? 0);
          const coaches = Number(val?.coaches ?? val?.coach ?? 0);
          return { name, Users: users, Coach: coaches };
        });
      }
    }

    if (Array.isArray(growthApiData) && growthApiData.length > 0) {
      return growthApiData.map((item: any) => ({
        name: item.month_name || item.name || item.month || item.label || "",
        Users: Number(item.users ?? item.user ?? item.Users ?? 0),
        Coach: Number(item.coaches ?? item.coach ?? item.Coach ?? 0),
      }));
    }

    return [];
  }, [growthApiData]);

  // Revenue Trends Dataset mapping
  const revenueTrendApiData = revenueTrendResponse?.data;
  const revenueTrendsChartData = React.useMemo(() => {
    if (!revenueTrendApiData) return [];

    if (typeof revenueTrendApiData === "object" && !Array.isArray(revenueTrendApiData)) {
      const entries = Object.entries(revenueTrendApiData);
      if (entries.length > 0) {
        return entries.map(([key, val]: [string, any]) => {
          const name = val?.month_name || val?.name || key.split(" ")[0] || key;
          const revenue = typeof val === "number" ? val : Number(val?.revenue ?? val?.Revenue ?? val?.amount ?? 0);
          return { name, Revenue: revenue };
        });
      }
    }

    if (Array.isArray(revenueTrendApiData) && revenueTrendApiData.length > 0) {
      return revenueTrendApiData.map((item: any) => ({
        name: item.month_name || item.name || item.month || item.label || "",
        Revenue: Number(item.revenue ?? item.Revenue ?? item.amount ?? 0),
      }));
    }

    return [];
  }, [revenueTrendApiData]);

  // Retention Dataset mapping from API
  const retentionChartData = React.useMemo(() => {
    const raw = analyticsStatsData?.user_retention || analyticsStatsData?.retention;
    if (!Array.isArray(raw)) return [];
    return raw.map((item: any) => ({
      name: item.month_name || item.name || item.month || item.label || "",
      Retention: Number(item.retention ?? item.Retention ?? item.percentage ?? 0),
    }));
  }, [analyticsStatsData]);

function formatPercentage(val?: number | string | null): string {
  if (val === undefined || val === null) return "0%";
  if (typeof val === "string" && val.includes("%")) return val;
  const num = Number(val);
  return isNaN(num) ? "0%" : `${num}%`;
}

  // Engagement Dataset mapping from API
  const engagementChartData = React.useMemo(() => {
    if (!analyticsStatsData) return [];

    const raw = analyticsStatsData?.user_engagement || analyticsStatsData?.engagement;
    if (Array.isArray(raw) && raw.length > 0) {
      const colors = ["#b5894b", "#f0b85d", "#d87a66", "#95a8b9"];
      return raw.map((item: any, idx: number) => ({
        name: item.name || item.label || item.type || "",
        value: Number(item.value ?? item.percentage ?? item.count ?? 0),
        count: Number(item.count ?? item.value ?? 0),
        fill: item.color || item.fill || colors[idx % colors.length],
      }));
    }

    const daily = Number(analyticsStatsData?.active_users?.daily ?? analyticsStatsData?.daily_active_users ?? 0);
    const weekly = Number(analyticsStatsData?.active_users?.weekly ?? analyticsStatsData?.weekly_active_users ?? 0);
    const monthly = Number(analyticsStatsData?.active_users?.monthly ?? analyticsStatsData?.monthly_active_users ?? 0);
    const total = Number(analyticsStatsData?.total_users ?? 0);
    const inactivePct = Number(analyticsStatsData?.inactive_user_percentage ?? 0);
    const inactive = total > 0 ? Math.max(0, total - monthly) : Math.round((total * inactivePct) / 100);

    return [
      { name: "Daily", value: daily, count: daily, fill: "#b5894b" },
      { name: "Weekly", value: weekly, count: weekly, fill: "#f0b85d" },
      { name: "Monthly", value: monthly, count: monthly, fill: "#d87a66" },
      { name: "Inactive users", value: inactive, count: inactive, fill: "#95a8b9" },
    ];
  }, [analyticsStatsData]);

  return (
    <div className="space-y-6 font-sans animate-in fade-in duration-300">
      {activeView === "dashboard" ? (
        /* MAIN DASHBOARD LAYOUT */
        <>
          {/* 4 Stats Cards Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="User Growth"
              value={formatPercentage(analyticsStatsData?.user_growth_percentage)}
              valueColor="text-slate-800 font-bold"
              icon={<MdPeople className="w-6 h-6 text-blue-600" />}
              iconBg="bg-blue-50"
            />
            <StatCard
              title="Revenue Growth"
              value={formatPercentage(analyticsStatsData?.revenue_growth_percentage)}
              valueColor="text-slate-800 font-bold"
              icon={<MdTrendingUp className="w-6 h-6 text-amber-600" />}
              iconBg="bg-amber-50"
            />
            <StatCard
              title="Inactive User"
              value={formatPercentage(analyticsStatsData?.inactive_user_percentage)}
              valueColor="text-slate-800 font-bold"
              icon={<MdAccessTime className="w-6 h-6 text-emerald-600" />}
              iconBg="bg-emerald-50"
            />
            <StatCard
              title="Conversion Rate"
              value={formatPercentage(analyticsStatsData?.conversion_rate_percentage)}
              valueColor="text-slate-800 font-bold"
              icon={<MdAttachMoney className="w-6 h-6 text-red-500" />}
              iconBg="bg-red-50"
            />
          </div>

          {/* Grid Row 1: Users & Coach Growth (Left) vs Revenue Trends (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <UserAndCoachGrowthChart
              data={growthChartData}
              isLoading={growthLoading}
            />
            <RevenueTrendsChart
              data={revenueTrendsChartData}
              isLoading={revenueTrendLoading}
              filter={revenueFilter}
              onFilterChange={setRevenueFilter}
            />
          </div>

          {/* Grid Row 2: User Retention (Left) vs Concentric User Engagement (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <UserRetentionChart
              data={retentionChartData}
              filter={retentionFilter}
              onFilterChange={setRetentionFilter}
            />
            <UserEngagementChart
              data={engagementChartData}
              totalUsers={analyticsStatsData?.total_users ?? "0"}
              isLoading={analyticsStatsLoading}
            />
          </div>

          {/* Grid Row 3: Conversation Tracking (Funnel) vs Top Coaches preview */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ConversationTrackingFunnel
              data={{
                signups: analyticsStatsData?.signups,
                onboardings: analyticsStatsData?.onboardings,
                started_no_contact_timer: analyticsStatsData?.started_no_contact_timer,
                contacted_coach: analyticsStatsData?.contacted_coach,
              }}
              isLoading={analyticsStatsLoading}
            />
            <CoachPerformancePreviewCard
              coaches={topCoachesList}
              isLoading={analyticsStatsLoading}
              onViewAll={() => setActiveView("performance")}
            />
          </div>
        </>
      ) : (
        /* VIEW 2: Detailed Coach Performance table view */
        <TopCoachAnylyticsInsights
          coaches={performanceCoachesList}
          isLoading={coachesPerformanceLoading}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onBack={() => setActiveView("dashboard")}
        />
      )}
    </div>
  );
}
