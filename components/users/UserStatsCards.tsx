"use client";

import * as React from "react";
import StatCard from "@/components/ui/dashboardCard";

export interface UserStatsData {
  total_users?: number | string;
  totalUsers?: number | string;
  total?: number | string;
  active_today?: number | string;
  activeToday?: number | string;
  active?: number | string;
  flagged_users?: number | string;
  flaggedUsers?: number | string;
  flagged?: number | string;
  suspended_users?: number | string;
  suspendedUsers?: number | string;
  suspended?: number | string;
  blocked_users?: number | string;
  blockedUsers?: number | string;
  [key: string]: any;
}

interface UserStatsCardsProps {
  stats?: UserStatsData | null;
  isLoading?: boolean;
  totalUsers?: string | number;
  activeToday?: string | number;
  flaggedUsers?: string | number;
  suspendedUsers?: string | number;
}

export default function UserStatsCards({
  stats,
  isLoading = false,
  totalUsers,
  activeToday,
  flaggedUsers,
  suspendedUsers,
}: UserStatsCardsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="bg-white border border-border p-6 rounded-2xl shadow-sm animate-pulse flex items-center min-h-[120px] w-full"
          >
            <div className="flex-1 space-y-3">
              <div className="h-3 bg-zinc-200 rounded w-1/2" />
              <div className="h-8 bg-zinc-200 rounded w-1/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  const realStats = (stats as any)?.data || stats;

  const formatValue = (val: number | string | undefined | null, defaultVal: string) => {
    if (val !== undefined && val !== null) {
      if (typeof val === "number") {
        return val.toLocaleString();
      }
      return String(val);
    }
    return defaultVal;
  };

  const displayTotalUsers = formatValue(
    realStats?.total_users ?? realStats?.totalUsers ?? realStats?.total ?? totalUsers,
    "0"
  );
  const displayActiveToday = formatValue(
    realStats?.active_today ?? realStats?.activeToday ?? realStats?.active ?? activeToday,
    "0"
  );
  const displayFlaggedUsers = formatValue(
    realStats?.flagged ?? realStats?.flagged_users ?? realStats?.flaggedUsers ?? flaggedUsers,
    "0"
  );
  const displaySuspendedUsers = formatValue(
    realStats?.blocked ??
      realStats?.blocked_users ??
      realStats?.blockedUsers ??
      realStats?.suspended_users ??
      realStats?.suspendedUsers ??
      realStats?.suspended ??
      suspendedUsers,
    "0"
  );

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        title="Total Users"
        value={displayTotalUsers}
        valueColor="text-[#b08b5c] font-bold"
      />
      <StatCard
        title="Active Today"
        value={displayActiveToday}
        valueColor="text-[#0da34c] font-bold"
      />
      <StatCard
        title="Flagged Users"
        value={displayFlaggedUsers}
        valueColor="text-[#0f766e] font-bold"
      />
      <StatCard
        title="Suspended"
        value={displaySuspendedUsers}
        valueColor="text-[#c2410c] font-bold"
      />
    </div>
  );
}
