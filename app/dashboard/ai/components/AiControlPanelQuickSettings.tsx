"use client";

import * as React from "react";

export interface AiControlPanelQuickSettingsProps {
  dailyWisdomEnabled: boolean;
  setDailyWisdomEnabled: (enabled: boolean) => void;
  followUpEnabled: boolean;
  setFollowUpEnabled: (enabled: boolean) => void;
  emotionalDetectionEnabled: boolean;
  setEmotionalDetectionEnabled: (enabled: boolean) => void;
}

export default function AiControlPanelQuickSettings({
  dailyWisdomEnabled,
  setDailyWisdomEnabled,
  followUpEnabled,
  setFollowUpEnabled,
  emotionalDetectionEnabled,
  setEmotionalDetectionEnabled,
}: AiControlPanelQuickSettingsProps) {
  return (
    <div className="bg-white border border-border p-6 rounded-2xl shadow-sm flex flex-col h-full font-sans">
      <h3 className="text-lg font-bold text-slate-800 tracking-tight mb-6">
        Quick Settings
      </h3>

      <div className="space-y-6">
        {/* Daily Wisdom toggle */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-slate-800">Daily Wisdom</p>
            <p className="text-xs text-[#6D6D6D] font-medium mt-0.5">Auto-generated</p>
          </div>
          <button
            type="button"
            onClick={() => setDailyWisdomEnabled(!dailyWisdomEnabled)}
            className={`w-11 h-6 rounded-full transition-colors relative focus:outline-none cursor-pointer ${
              dailyWisdomEnabled ? "bg-[#0da34c]" : "bg-[#e2e8e2]"
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                dailyWisdomEnabled ? "translate-x-5" : ""
              }`}
            />
          </button>
        </div>

        {/* Milestone Messages toggle */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-slate-800">Follow up Milestone Messages</p>
            <p className="text-xs text-[#6D6D6D] font-medium mt-0.5">7, 14, 30, 60, 90 days</p>
          </div>
          <button
            type="button"
            onClick={() => setFollowUpEnabled(!followUpEnabled)}
            className={`w-11 h-6 rounded-full transition-colors relative focus:outline-none cursor-pointer ${
              followUpEnabled ? "bg-[#0da34c]" : "bg-[#e2e8e2]"
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                followUpEnabled ? "translate-x-5" : ""
              }`}
            />
          </button>
        </div>

        {/* Emotional Detection toggle */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-slate-800">Emotional Detection</p>
            <p className="text-xs text-[#6D6D6D] font-medium mt-0.5">Analyze patterns</p>
          </div>
          <button
            type="button"
            onClick={() => setEmotionalDetectionEnabled(!emotionalDetectionEnabled)}
            className={`w-11 h-6 rounded-full transition-colors relative focus:outline-none cursor-pointer ${
              emotionalDetectionEnabled ? "bg-[#0da34c]" : "bg-[#e2e8e2]"
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                emotionalDetectionEnabled ? "translate-x-5" : ""
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
