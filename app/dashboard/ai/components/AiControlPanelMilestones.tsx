"use client";

import * as React from "react";

export interface MilestoneItem {
  id: string;
  day: string;
  quote?: string;
}

export interface AiControlPanelMilestonesProps {
  milestones: MilestoneItem[];
  onAddMilestone: (day: string, quote?: string) => void;
  onDeleteMilestone: (id: string) => void;
}

export default function AiControlPanelMilestones({
  milestones,
  onAddMilestone,
  onDeleteMilestone,
}: AiControlPanelMilestonesProps) {
  const [milestoneDay, setMilestoneDay] = React.useState("");
  const [milestoneQuote, setMilestoneQuote] = React.useState("");

  const isAddDisabled = !milestoneDay.trim();

  const handleAdd = () => {
    if (isAddDisabled) return;
    onAddMilestone(milestoneDay.trim(), milestoneQuote.trim());
    setMilestoneDay("");
    setMilestoneQuote("");
  };

  return (
    <div className="bg-white border border-border p-6 rounded-2xl shadow-sm flex flex-col font-sans">
      <h3 className="text-lg font-bold text-slate-800 tracking-tight">
        Milestone Days
      </h3>
      <p className="text-xs font-semibold text-[#6D6D6D] mt-1">
        Highlight specific days as milestones, regardless of source mode.
      </p>

      {/* Input row */}
      <div className="grid grid-cols-1 md:grid-cols-10 gap-4 items-end bg-[#f8faf8] border border-border rounded-xl p-4 mt-6">
        <div className="flex flex-col md:col-span-3">
          <span className="text-xs font-semibold text-[#6D6D6D] mb-1.5">
            Enter Day
          </span>
          <input
            type="text"
            placeholder="e.g. Day 3"
            value={milestoneDay}
            onChange={(e) => setMilestoneDay(e.target.value)}
            className="w-full bg-white border border-[#E2E8F0] rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0da34c] transition-all h-9"
          />
        </div>

        <div className="flex flex-col md:col-span-5">
          <span className="text-xs font-semibold text-[#6D6D6D] mb-1.5">
            Write the quote for this day
          </span>
          <input
            type="text"
            placeholder="Enter milestone message..."
            value={milestoneQuote}
            onChange={(e) => setMilestoneQuote(e.target.value)}
            className="w-full bg-white border border-[#E2E8F0] rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0da34c] transition-all h-9"
          />
        </div>

        <div className="md:col-span-2">
          <button
            type="button"
            onClick={handleAdd}
            disabled={isAddDisabled}
            className={`w-full rounded-xl py-2 text-xs font-bold transition-all h-9 flex items-center justify-center gap-1.5 shadow-sm ${
              isAddDisabled
                ? "bg-zinc-200 text-zinc-400 cursor-not-allowed opacity-70"
                : "bg-[#0da34c] hover:bg-[#0da34c]/95 text-white cursor-pointer"
            }`}
          >
            <span className="text-sm font-semibold">+</span> Add
          </button>
        </div>
      </div>

      {/* Milestone List with Quotes */}
      {milestones.length === 0 ? (
        <div className="py-8 text-center text-[#6D6D6D] text-xs font-medium border border-dashed border-border rounded-xl mt-5 font-sans">
          No milestone days found. Add your first milestone above!
        </div>
      ) : (
        <div className="space-y-3 mt-5">
          {milestones.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between border border-border rounded-xl p-4 hover:shadow-sm transition-all font-sans"
            >
              <div className="flex items-center gap-4 min-w-0">
                <span className="inline-flex px-3 py-1 rounded-md text-[11px] font-semibold bg-[#e8f5e9] text-[#0da34c] border border-[#c8e6c9]/40 whitespace-nowrap shrink-0">
                  {m.day}
                </span>
                {m.quote ? (
                  <p className="text-sm text-slate-700 font-medium truncate">
                    {m.quote}
                  </p>
                ) : (
                  <span className="text-xs text-slate-400 italic">No quote provided</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => onDeleteMilestone(m.id)}
                className="p-1.5 hover:bg-red-50 text-red-400 hover:text-red-500 rounded-lg transition-colors cursor-pointer shrink-0"
                title="Remove milestone"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.34 9m-4.78 0L9 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
