"use client";

import * as React from "react";
import { MdStar, MdArrowForward } from "react-icons/md";

export interface TopCoachItem {
  id: string;
  name: string;
  avatar: string | null;
  rating: number;
  sessions: string;
  earnings: string;
  rankDisplay: string;
  rank: number;
}

interface CoachPerformancePreviewCardProps {
  coaches: TopCoachItem[];
  isLoading: boolean;
  onViewAll: () => void;
}

export default function CoachPerformancePreviewCard({
  coaches,
  isLoading,
  onViewAll,
}: CoachPerformancePreviewCardProps) {
  return (
    <div className="bg-white border border-border p-6 rounded-2xl shadow-sm flex flex-col justify-between">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-base font-bold text-slate-800 font-sans">
          Coach Performance
        </h3>
        <button
          onClick={onViewAll}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0da34c] hover:underline cursor-pointer focus:outline-none"
        >
          <span>View All</span>
          <MdArrowForward className="w-4 h-4" />
        </button>
      </div>

      {isLoading ? (
        <div className="py-12 flex items-center justify-center bg-slate-50 border border-border rounded-xl text-xs text-slate-400 animate-pulse font-sans">
          Loading Coach Performance...
        </div>
      ) : coaches.length === 0 ? (
        <div className="py-12 flex flex-col items-center justify-center border border-dashed border-border rounded-xl">
          <p className="text-xs text-slate-400 font-medium font-sans">
            No coach performance data available.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {coaches.map((coach) => {
            let badgeClass = "bg-slate-100 text-slate-600";
            if (
              coach.rank === 1 ||
              coach.rankDisplay?.toLowerCase().includes("1st")
            ) {
              badgeClass = "bg-emerald-50 text-[#0da34c]";
            } else if (
              coach.rank === 2 ||
              coach.rankDisplay?.toLowerCase().includes("2nd")
            ) {
              badgeClass = "bg-blue-50 text-blue-600";
            } else if (
              coach.rank === 3 ||
              coach.rankDisplay?.toLowerCase().includes("3rd") ||
              coach.rankDisplay?.toLowerCase().includes("third")
            ) {
              badgeClass = "bg-red-50 text-red-500";
            }

            return (
              <div
                key={coach.id}
                className="flex items-center justify-between p-3 border border-border rounded-xl bg-zinc-50/20"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={coach.avatar || "/default-avatar.svg"}
                    alt={coach.name}
                    className="w-10 h-10 rounded-full object-cover shrink-0 border border-border"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/default-avatar.svg";
                    }}
                  />
                  <div>
                    <p className="font-bold text-slate-800 text-sm">
                      {coach.name}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5 text-xs text-[#6D6D6D]">
                      <div className="flex items-center gap-0.5">
                        <MdStar className="w-3.5 h-3.5 text-amber-400" />
                        <span>{coach.rating}</span>
                      </div>
                      <span>•</span>
                      <span>{coach.sessions}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span className="font-bold text-slate-800 text-sm">
                    {coach.earnings}
                  </span>
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-md ${badgeClass}`}
                  >
                    {coach.rankDisplay}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
