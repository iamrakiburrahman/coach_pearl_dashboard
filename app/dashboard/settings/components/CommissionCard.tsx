"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  MdVideoCameraFront,
  MdPhoneInTalk,
  MdChatBubbleOutline,
  MdSave,
} from "react-icons/md";

interface CommissionCardProps {
  sessionCommission: number;
  setSessionCommission: (val: number) => void;
  callCommission: number;
  setCallCommission: (val: number) => void;
  textCommission: number;
  setTextCommission: (val: number) => void;
  onSave?: () => Promise<void>;
  isSaving?: boolean;
  isLoading?: boolean;
}

export default function CommissionCard({
  sessionCommission,
  setSessionCommission,
  callCommission,
  setCallCommission,
  textCommission,
  setTextCommission,
  onSave,
  isSaving = false,
  isLoading = false,
}: CommissionCardProps) {
  const commissionConfigs = [
    {
      id: "session",
      title: "Session Commission",
      description: "Percentage taken from coach 1-on-1 scheduled sessions.",
      value: sessionCommission,
      setter: setSessionCommission,
      icon: <MdVideoCameraFront className="w-5 h-5 text-[#0da34c]" />,
      iconBg: "bg-emerald-50 border border-emerald-100",
      accentColor: "accent-[#0da34c]",
      badgeColor: "bg-emerald-50 text-[#0da34c] border-emerald-200/60",
    },
    {
      id: "call",
      title: "Call Commission",
      description: "Percentage taken from coach pay-per-minute audio/video calls.",
      value: callCommission,
      setter: setCallCommission,
      icon: <MdPhoneInTalk className="w-5 h-5 text-blue-600" />,
      iconBg: "bg-blue-50 border border-blue-100",
      accentColor: "accent-blue-600",
      badgeColor: "bg-blue-50 text-blue-600 border-blue-200/60",
    },
    {
      id: "text",
      title: "Text Commission",
      description: "Percentage taken from coach paid messaging / text consultations.",
      value: textCommission,
      setter: setTextCommission,
      icon: <MdChatBubbleOutline className="w-5 h-5 text-purple-600" />,
      iconBg: "bg-purple-50 border border-purple-100",
      accentColor: "accent-purple-600",
      badgeColor: "bg-purple-50 text-purple-600 border-purple-200/60",
    },
  ];

  return (
    <div className="bg-white border border-border p-6 rounded-2xl shadow-sm flex flex-col space-y-6 transition-all duration-200 hover:shadow-md font-sans">
      {/* Header and Save Button */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border pb-4">
        <div>
          <h3 className="text-base font-bold text-slate-800 tracking-tight">
            Pricing & Commissions
          </h3>
          <p className="text-xs text-[#6D6D6D] mt-0.5">
            Configure platform percentage deductions for sessions, calls, and messaging.
          </p>
        </div>

        {onSave && (
          <Button
            onClick={onSave}
            disabled={isSaving || isLoading}
            className="bg-[#0da34c] hover:bg-[#0da34c]/90 text-white font-semibold text-xs h-9 px-4.5 rounded-xl shadow-sm cursor-pointer flex items-center gap-2 self-end sm:self-auto shrink-0"
          >
            {isSaving ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <MdSave className="w-4 h-4" />
                <span>Save Changes</span>
              </>
            )}
          </Button>
        )}
      </div>

      {/* 3-Card Commission Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {commissionConfigs.map((item) => (
          <div
            key={item.id}
            className="bg-[#f8faf8] border border-border rounded-xl p-4.5 flex flex-col justify-between space-y-3.5"
          >
            {/* Top Row: Icon + Title + Direct Number Input */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${item.iconBg}`}
                >
                  {item.icon}
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-bold text-slate-800 truncate block">
                    {item.title}
                  </span>
                  <span className="text-[10px] text-[#6D6D6D] font-medium">
                    Rate
                  </span>
                </div>
              </div>

              {/* Number Input with % */}
              <div className="flex items-center gap-1 bg-white border border-border rounded-lg px-2 py-1 shadow-2xs shrink-0">
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={0.5}
                  value={item.value}
                  onChange={(e) => {
                    const parsed = parseFloat(e.target.value);
                    if (isNaN(parsed)) {
                      item.setter(0);
                    } else {
                      item.setter(Math.min(100, Math.max(0, parsed)));
                    }
                  }}
                  className="w-11 text-xs font-bold text-slate-800 text-right focus:outline-none bg-transparent"
                />
                <span className="text-xs font-bold text-slate-500">%</span>
              </div>
            </div>

            {/* Slider Row */}
            <div className="space-y-1.5 pt-1">
              <input
                type="range"
                min="0"
                max="100"
                step="0.5"
                value={item.value}
                onChange={(e) => item.setter(parseFloat(e.target.value) || 0)}
                className={`w-full ${item.accentColor} h-2 bg-zinc-200 rounded-lg appearance-none cursor-pointer`}
              />
              <div className="flex justify-between text-[10px] text-[#6D6D6D]/70 font-semibold px-0.5">
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
              </div>
            </div>

            {/* Description */}
            <p className="text-[11px] text-[#6D6D6D] font-medium leading-relaxed border-t border-zinc-200/60 pt-2">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

