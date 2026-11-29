/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import * as React from "react";
import StatCard from "@/components/ui/dashboardCard";
import { DashboardMetrics } from "@/lib/mock-data";
import {
  MdSupervisedUserCircle,
  MdMessage,
  MdCall,
  MdReportProblem,
} from "react-icons/md";

interface DashboardMetricsGridProps {
  metrics: DashboardMetrics | null;
  data: any;
}

export default function DashboardMetricsGrid({
  metrics,
  data,
}: DashboardMetricsGridProps) {
  console.log(data)
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Row 1 Metrics (without icons) */}
      <StatCard
        title="Total Users"
        value={data?.total_users ?? "0"}
      />
      <StatCard
        title="Active Coaches"
        value={data?.active_coaches ?? "0"}
      />
      <StatCard
        title="Total Revenue"
        value={
          typeof data?.total_revenue === "number"
            ? `$${data.total_revenue}`
            : data?.total_revenue ?? "$0"
        }
      />
      <StatCard
        title="New Signups (Today)"
        value={data?.new_signups_today ?? 0}
      />

      {/* Row 2 Metrics (with icons) */}
      <StatCard
        title="Bookings Today"
        value={`${data?.bookings_today ?? 0} Sessions`}
        icon={<MdSupervisedUserCircle className="w-6 h-6" />}
        iconBg="bg-indigo-50"
        iconColor="text-indigo-600"
      />
      <StatCard
        title="Instant Texts"
        value={`${data?.instant_texts ?? 0} Chats`}
        icon={<MdMessage className="w-6 h-6" />}
        iconBg="bg-amber-50"
        iconColor="text-amber-600"
      />
      <StatCard
        title="Instant Calls"
        value={`${data?.instant_calls ?? 0} Calls`}
        icon={<MdCall className="w-6 h-6" />}
        iconBg="bg-emerald-50"
        iconColor="text-emerald-600"
      />
      <StatCard
        title="Pending Reports"
        value={`${data?.pending_reports ?? 0} Issues`}
        icon={<MdReportProblem className="w-6 h-6" />}
        iconBg="bg-red-50"
        iconColor="text-red-600"
      />
    </div>
  );
}
