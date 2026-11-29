"use client";

import * as React from "react";
import { AiControlPanelStatsData } from "@/services/aicontrolPanel.service";

export interface AiControlPanelStatsCardsProps {
  stats?: AiControlPanelStatsData | null;
  triggersToday?: number;
  successRate?: string;
  activeRules?: number;
  avgResponseTime?: string;
}

export default function AiControlPanelStatsCards({
  stats,
  triggersToday,
  successRate,
  activeRules,
  avgResponseTime,
}: AiControlPanelStatsCardsProps) {
  const displayTriggersToday = stats?.ai_triggers_today ?? triggersToday ?? 0;
  const displaySuccessRate = stats?.success_rate ?? successRate ?? "0%";
  const displayActiveRules = stats?.active_rules ?? activeRules ?? 0;
  const displayAvgResponseTime = stats?.average_response_time ?? avgResponseTime ?? "0.0s";

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 font-sans">
      <div className="bg-white border border-border p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 min-h-[120px] flex flex-col justify-between">
        <span className="text-xs font-semibold text-[#6D6D6D] uppercase tracking-wider">
          AI Triggers Today
        </span>
        <span className="text-3xl font-extrabold text-[#d97706] tracking-tight mt-1">
          {displayTriggersToday}
        </span>
      </div>
      <div className="bg-white border border-border p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 min-h-[120px] flex flex-col justify-between">
        <span className="text-xs font-semibold text-[#6D6D6D] uppercase tracking-wider">
          Success Rate
        </span>
        <span className="text-3xl font-extrabold text-[#0da34c] tracking-tight mt-1">
          {displaySuccessRate}
        </span>
      </div>
      <div className="bg-white border border-border p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 min-h-[120px] flex flex-col justify-between">
        <span className="text-xs font-semibold text-[#6D6D6D] uppercase tracking-wider">
          Active Rules
        </span>
        <span className="text-3xl font-extrabold text-[#0f766e] tracking-tight mt-1">
          {displayActiveRules}
        </span>
      </div>
      <div className="bg-white border border-border p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 min-h-[120px] flex flex-col justify-between">
        <span className="text-xs font-semibold text-[#6D6D6D] uppercase tracking-wider">
          Average Response Time
        </span>
        <span className="text-3xl font-extrabold text-[#b25e2e] tracking-tight mt-1">
          {displayAvgResponseTime}
        </span>
      </div>
    </div>
  );
}
