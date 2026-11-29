"use client";

import * as React from "react";
import { MdSearch, MdClose, MdStar, MdArrowBack } from "react-icons/md";

export interface PerformanceCoachRow {
  id: string;
  name: string;
  specialty: string;
  plan: string;
  sessions: number;
  rating: number;
  earnings: string;
  avatar: string | null;
}

interface TopCoachAnylyticsInsightsProps {
  coaches: PerformanceCoachRow[];
  isLoading: boolean;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onBack: () => void;
}

export default function TopCoachAnylyticsInsights({
  coaches,
  isLoading,
  searchQuery,
  onSearchChange,
  onBack,
}: TopCoachAnylyticsInsightsProps) {
  console.log(coaches)
  return (
    <div className="bg-white border border-border p-6 rounded-2xl shadow-sm flex flex-col">
      {/* Back Navigation control */}
      <button
        onClick={() => {
          onSearchChange("");
          onBack();
        }}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0da34c] hover:underline mb-6 cursor-pointer focus:outline-none"
      >
        <MdArrowBack className="w-4 h-4" />
        <span>Back to Analytics</span>
      </button>

      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-bold text-slate-800 font-sans">
          Coach Performance
        </h3>

        {/* Search bar inside the detailed ledger list */}
        <div className="relative max-w-[240px]">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <MdSearch className="w-5 h-5 text-[#0da34c]" />
          </span>
          <input
            type="text"
            placeholder="Search coach..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-[#f8faf8] border border-border rounded-xl pl-9 pr-8 py-1.5 text-[13px] text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all h-9"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange("")}
              className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-foreground/50 hover:text-foreground cursor-pointer"
            >
              <MdClose className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Coach performance ledger table */}
      <div className="overflow-x-auto -mx-6 border-t border-border">
        {isLoading ? (
          <div className="py-12 text-center text-slate-400 font-medium font-sans animate-pulse">
            Loading coach performance details...
          </div>
        ) : coaches.length === 0 ? (
          <div className="py-12 text-center text-[#6D6D6D] font-medium font-sans">
            No coaches found matching your criteria.
          </div>
        ) : (
          <table className="w-full text-left border-collapse min-w-[800px] font-sans">
            <thead>
              <tr className="bg-zinc-50 border-b border-border text-[13px] font-semibold text-[#6D6D6D] tracking-wide">
                <th className="px-6 py-4">Coach</th>
                <th className="px-6 py-4">Specialty</th>
                <th className="px-6 py-4">Plan</th>
                <th className="px-6 py-4">Sessions</th>
                <th className="px-6 py-4">Ratings</th>
                <th className="px-6 py-4">Earnings</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-[14px]">
              {coaches.map((row) => (
                <tr
                  key={row.id || row.name}
                  className="hover:bg-zinc-50/50 transition-colors"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <img
                        src={row.avatar || "/default-avatar.svg"}
                        alt={row.name}
                        className="w-9 h-9 rounded-full object-cover shrink-0 border border-border"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "/default-avatar.svg";
                        }}
                      />
                      <span className="font-bold text-slate-800">{row.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-[#6D6D6D] font-sans">
                    {row.specialty}
                  </td>
                  <td className="px-6 py-4 text-[#6D6D6D]">{row.plan}</td>
                  <td className="px-6 py-4 text-[#6D6D6D] font-sans">
                    {row.sessions}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-1 text-[#6D6D6D] font-medium">
                      <MdStar className="w-4 h-4 text-amber-400" />
                      <span>{row.rating}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-extrabold text-slate-800">
                    {row.earnings}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
