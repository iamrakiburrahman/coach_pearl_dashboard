"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  fetchDashboarOverviewData,
  fetchMarketAnalyticsStats,
  fetchMarketAnalyticsUser,
} from "@/services/dashboard.service";
import {
  mockApi,
  DashboardMetrics,
  RecentActivity,
  CoachBid,
  CoachApproval,
  RevenueOverviewData,
} from "@/lib/mock-data";
import {
  DashboardMetricsGrid,
  RecentActivityPanel,
  CoachBiddingPanel,
  CoachApprovalPanel,
  RevenueOverviewChart,
} from "@/components/dashboard";

export default function DashboardOverview() {
  const [loading, setLoading] = React.useState(true);
  const [metrics, setMetrics] = React.useState<DashboardMetrics | null>(null);
  const [activities, setActivities] = React.useState<RecentActivity[]>([]);
  const [bids, setBids] = React.useState<CoachBid[]>([]);
  const [approvals, setApprovals] = React.useState<CoachApproval[]>([]);
  const [revenue, setRevenue] = React.useState<RevenueOverviewData[]>([]);

  // Fetch Market Analytics Stats API
  const { data: statsResponse } = useQuery({
    queryKey: ["marketAnalyticsStats"],
    queryFn: () => fetchMarketAnalyticsStats(),
  });
  const { data: dashboardOverviewResponse } = useQuery({
    queryKey: ["overview"],
    queryFn: () => fetchDashboarOverviewData(),
  });
  console.log(dashboardOverviewResponse, "dashboardOverviewResponse")

  // Fetch Market Analytics User API
  const { data: userAnalyticsResponse } = useQuery({
    queryKey: ["marketAnalyticsUser"],
    queryFn: () => fetchMarketAnalyticsUser(),
  });

  React.useEffect(() => {
    // Fetch dashboard dataset concurrently
    Promise.all([
      mockApi.getDashboardMetrics(),
      mockApi.getRecentActivities(),
      mockApi.getCoachBids(),
      mockApi.getPendingApprovals(),
      mockApi.getRevenueOverview(),
    ]).then(([m, a, b, ap, r]) => {
      setMetrics(m);
      setActivities(a);
      setBids(b);
      setApprovals(ap);
      setRevenue(r);
      setTimeout(() => setLoading(false), 500);
    });
  }, []);

  const handleApprove = (id: string) => {
    mockApi.approveCoach(id).then(() => {
      setApprovals((prev) => prev.filter((appr) => appr.id !== id));
    });
  };

  if (loading) {
    return (
      <div className="space-y-6 font-sans">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div
              key={i}
              className="bg-white border border-border p-6 rounded-2xl space-y-3 shadow-sm min-h-[120px] flex flex-col justify-center animate-pulse"
            >
              <div className="h-3.5 bg-zinc-200 rounded w-2/3" />
              <div className="h-7 bg-zinc-200 rounded w-1/2" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-border p-6 rounded-2xl h-80 animate-pulse shadow-sm" />
          <div className="bg-white border border-border p-6 rounded-2xl h-80 animate-pulse shadow-sm" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans animate-in fade-in duration-300">
      {/* 8-Card Stat Grid */}
      <DashboardMetricsGrid metrics={metrics} data={dashboardOverviewResponse?.data?.summary_cards
      } />

      {/* Main Grid: Activities & Bidding */}
      <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
        <RecentActivityPanel activities={dashboardOverviewResponse?.data?.recent_activity
        } />
        <CoachBiddingPanel bids={dashboardOverviewResponse?.data?.featured_coaches_bidding
        } />
      </div>

      {/* Bottom Grid: Approvals & Revenue Area Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CoachApprovalPanel approvals={dashboardOverviewResponse?.data?.coach_approval
        } onApprove={handleApprove} />
        <RevenueOverviewChart revenue={dashboardOverviewResponse?.data?.revenue_overview} />
      </div>
    </div>
  );
}
