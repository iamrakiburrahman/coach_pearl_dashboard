"use client";

import * as React from "react";

export interface ConversationTrackingData {
  signups?: number;
  onboardings?: number;
  started_no_contact_timer?: number;
  contacted_coach?: number;
}

interface ConversationTrackingFunnelProps {
  data?: ConversationTrackingData | null;
  isLoading?: boolean;
}

function formatNumber(val?: number | null): string {
  if (val === undefined || val === null) return "0";
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (val >= 1_000) return `${(val / 1_000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(val);
}

export default function ConversationTrackingFunnel({
  data,
  isLoading = false,
}: ConversationTrackingFunnelProps) {
  const signups = data?.signups ?? 0;
  const onboardings = data?.onboardings ?? 0;
  const startedNoContactTimer = data?.started_no_contact_timer ?? 0;
  const contactedCoach = data?.contacted_coach ?? 0;

  const base = Math.max(signups, 1);
  const signupsPct = signups > 0 ? 100 : 0;
  const onboardingsPct = Math.min(100, Math.round((onboardings / base) * 100));
  const timerPct = Math.min(100, Math.round((startedNoContactTimer / base) * 100));
  const contactedPct = Math.min(100, Math.round((contactedCoach / base) * 100));

  const steps = [
    {
      id: "signups",
      label: "Sign Ups",
      value: signups,
      percentage: signupsPct,
      barWidth: signupsPct,
    },
    {
      id: "onboardings",
      label: "Onboarding",
      value: onboardings,
      percentage: onboardingsPct,
      barWidth: Math.max(onboardingsPct, onboardings > 0 ? 6 : 0),
    },
    {
      id: "timer",
      label: "Started No Contacts Timer",
      value: startedNoContactTimer,
      percentage: timerPct,
      barWidth: Math.max(timerPct, startedNoContactTimer > 0 ? 6 : 0),
    },
    {
      id: "contacted",
      label: "Contacted Coach",
      value: contactedCoach,
      percentage: contactedPct,
      barWidth: Math.max(contactedPct, contactedCoach > 0 ? 6 : 0),
    },
  ];

  return (
    <div className="bg-white border border-border p-6 rounded-2xl shadow-sm flex flex-col justify-between">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-base font-bold text-slate-800 font-sans">
          Conversion Tracking
        </h3>
        {signups > 0 && (
          <span className="text-xs font-semibold text-slate-400">
            {contactedPct}% Overall Conversion
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-4 font-sans text-xs animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="space-y-1.5">
              <div className="flex justify-between items-center">
                <div className="h-4 bg-zinc-200 rounded w-28" />
                <div className="h-4 bg-zinc-200 rounded w-12" />
              </div>
              <div className="w-full bg-zinc-100 rounded-xl h-9" />
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4 font-sans text-xs">
          {steps.map((step) => (
            <div key={step.id} className="space-y-1.5">
              <div className="flex justify-between items-center font-bold text-slate-700">
                <span>{step.label}</span>
                <div className="flex items-center gap-2">
                  {signups > 0 && (
                    <span className="text-[11px] font-semibold text-slate-400">
                      {step.percentage}%
                    </span>
                  )}
                  <span>{formatNumber(step.value)}</span>
                </div>
              </div>
              <div className="w-full bg-zinc-50 rounded-xl h-9 overflow-hidden relative border border-zinc-100/60">
                <div
                  className="bg-amber-100/60 hover:bg-amber-100 transition-all duration-500 h-full rounded-xl"
                  style={{ width: `${step.barWidth}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
