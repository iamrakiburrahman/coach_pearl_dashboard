"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { Modal } from "@/components/ui/modal";
import { MdAutorenew, MdSchedule, MdEmojiEvents } from "react-icons/md";
import {
  BiddingAutomationConfig,
  BiddingPayload,
  BiddingSessionDetail,
  BiddingSlotDetail,
  fetchCurrentBidding,
} from "@/services/bidding.service";

interface CurrentBiddingShape extends Partial<BiddingSessionDetail> {
  automation?: BiddingAutomationConfig | null;
}

interface BiddingConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPublish: (payload: BiddingPayload) => void;
  currentConfig?: CurrentBiddingShape | null;
  automationConfig?: BiddingAutomationConfig | null;
}

const CYCLE_PRESETS = [
  { label: "24 Hours", minutes: 1440 },
  { label: "3 Days", minutes: 4320 },
  { label: "1 Week", minutes: 10080 },
  { label: "Custom", minutes: -1 },
];

const FEATURED_PRESETS = [
  { label: "Same as Cycle", minutes: 0 },
  { label: "24 Hours", minutes: 1440 },
  { label: "1 Week", minutes: 10080 },
  { label: "Custom", minutes: -1 },
];

function formatDurationLabel(totalMinutes: number): string {
  if (!totalMinutes || totalMinutes <= 0) return "24 Hours";
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const mins = totalMinutes % 60;
  const parts: string[] = [];
  if (days > 0) parts.push(`${days} ${days === 1 ? "day" : "days"}`);
  if (hours > 0) parts.push(`${hours} ${hours === 1 ? "hr" : "hrs"}`);
  if (mins > 0) parts.push(`${mins} min`);
  return parts.join(", ") || "1 min";
}

interface BiddingConfigFormProps {
  onClose: () => void;
  onPublish: (payload: BiddingPayload) => void;
  liveSession: CurrentBiddingShape | null;
  liveAutomation: BiddingAutomationConfig | null;
}

function BiddingConfigForm({
  onClose,
  onPublish,
  liveSession,
  liveAutomation,
}: BiddingConfigFormProps) {
  const source = liveSession || liveAutomation;
  const slot5Obj = Array.isArray(liveSession?.slots)
    ? liveSession.slots.find((s: BiddingSlotDetail) => s.slot_number === 5)
    : null;

  const initialCycleMin =
    liveAutomation?.cycle_duration_minutes ??
    liveSession?.cycle_duration_minutes ??
    1440;
  const initialFeatMin =
    liveAutomation?.featured_duration_minutes ?? initialCycleMin;

  const [slot1, setSlot1] = React.useState(source?.slot_1_min_price ?? "");
  const [slot2, setSlot2] = React.useState(source?.slot_2_min_price ?? "");
  const [slot3, setSlot3] = React.useState(source?.slot_3_min_price ?? "");
  const [slot4, setSlot4] = React.useState(source?.slot_4_min_price ?? "");
  const [raffle, setRaffle] = React.useState(
    source?.ticket_price ?? slot5Obj?.minimum_price ?? ""
  );

  const [autoRenew, setAutoRenew] = React.useState(
    typeof liveAutomation?.auto_renew === "boolean"
      ? liveAutomation.auto_renew
      : true
  );
  const [cyclePreset, setCyclePreset] = React.useState<number>(() =>
    [1440, 4320, 10080].includes(initialCycleMin) ? initialCycleMin : -1
  );
  const [customDays, setCustomDays] = React.useState<number>(() =>
    Math.floor(initialCycleMin / 1440)
  );
  const [customHours, setCustomHours] = React.useState<number>(() =>
    Math.floor((initialCycleMin % 1440) / 60)
  );
  const [customMinutes, setCustomMinutes] = React.useState<number>(() =>
    initialCycleMin % 60
  );

  const [featuredPreset, setFeaturedPreset] = React.useState<number>(() => {
    if (initialFeatMin === initialCycleMin) return 0;
    if ([1440, 10080].includes(initialFeatMin)) return initialFeatMin;
    return -1;
  });
  const [customFeatDays, setCustomFeatDays] = React.useState<number>(() =>
    Math.floor(initialFeatMin / 1440)
  );
  const [customFeatHours, setCustomFeatHours] = React.useState<number>(() =>
    Math.floor((initialFeatMin % 1440) / 60)
  );

  const resolvedCycleMinutes = React.useMemo(() => {
    if (cyclePreset > 0) return cyclePreset;
    const total =
      (Number(customDays) || 0) * 1440 +
      (Number(customHours) || 0) * 60 +
      (Number(customMinutes) || 0);
    return Math.max(1, total);
  }, [cyclePreset, customDays, customHours, customMinutes]);

  const resolvedFeaturedMinutes = React.useMemo(() => {
    if (featuredPreset === 0) return resolvedCycleMinutes;
    if (featuredPreset > 0) return featuredPreset;
    const total =
      (Number(customFeatDays) || 0) * 1440 +
      (Number(customFeatHours) || 0) * 60;
    return Math.max(1, total);
  }, [featuredPreset, resolvedCycleMinutes, customFeatDays, customFeatHours]);

  const handlePublish = () => {
    const now = new Date();
    const cycleMs = resolvedCycleMinutes * 60 * 1000;
    const featuredMs = resolvedFeaturedMinutes * 60 * 1000;

    let biddingStart = now;
    let biddingEnd = new Date(now.getTime() + cycleMs);

    if (liveSession?.id && liveSession?.status === "ACTIVE" && liveSession?.bidding_start_date) {
      const existingStart = new Date(liveSession.bidding_start_date);
      if (!isNaN(existingStart.getTime())) {
        const candidateEnd = new Date(existingStart.getTime() + cycleMs);
        biddingStart = existingStart;
        biddingEnd = candidateEnd.getTime() > now.getTime()
          ? candidateEnd
          : new Date(now.getTime() + cycleMs);
      }
    }

    const featuredStart = new Date(biddingEnd.getTime());
    const featuredEnd = new Date(biddingEnd.getTime() + featuredMs);

    const payload: BiddingPayload = {
      title: liveSession?.title || liveAutomation?.title || "Featured Slots Bidding",
      slot_1_min_price: (parseFloat(slot1) || 0).toFixed(2),
      slot_2_min_price: (parseFloat(slot2) || 0).toFixed(2),
      slot_3_min_price: (parseFloat(slot3) || 0).toFixed(2),
      slot_4_min_price: (parseFloat(slot4) || 0).toFixed(2),
      ticket_price: (parseFloat(raffle) || 0).toFixed(2),
      bidding_start_date: biddingStart.toISOString(),
      bidding_end_date: biddingEnd.toISOString(),
      featured_start_date: featuredStart.toISOString(),
      featured_end_date: featuredEnd.toISOString(),
      auto_renew: autoRenew,
      cycle_duration_minutes: resolvedCycleMinutes,
      featured_duration_minutes: resolvedFeaturedMinutes,
    };
    onPublish(payload);
  };

  return (
    <div className="font-sans text-left p-2 space-y-5">
      {/* Title */}
      <div>
        <h3 className="text-xl font-bold text-slate-800 font-sans tracking-tight">
          Bidding System Configuration
        </h3>
        <p className="text-xs text-[#6D6D6D] mt-0.5">
          Set slot minimums, cycle duration, and automated renewal schedule
        </p>
      </div>

      {/* Form Fields */}
      <div className="space-y-4">
        <label className="text-[12px] font-semibold text-slate-500 font-sans block uppercase tracking-wide">
          Set Minimum Bid Amount
        </label>

        {/* Slots Grid */}
        <div className="grid grid-cols-2 gap-3.5">
          {[
            { label: "1st Slot", value: slot1, setter: setSlot1 },
            { label: "2nd Slot", value: slot2, setter: setSlot2 },
            { label: "3rd Slot", value: slot3, setter: setSlot3 },
            { label: "4th Slot", value: slot4, setter: setSlot4 },
          ].map((item) => (
            <div key={item.label} className="flex flex-col">
              <label className="text-xs font-semibold text-slate-400 mb-1.5 font-sans">
                {item.label}
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={item.value}
                onChange={(e) => item.setter(e.target.value)}
                className="w-full bg-white border border-[#E2E8F0] rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0da34c] transition-all h-11"
              />
            </div>
          ))}
        </div>

        {/* Raffle ticket price input */}
        <div className="flex flex-col">
          <label className="text-xs font-semibold text-slate-400 mb-1.5 font-sans">
            Raffle Price for 5th Slot
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            placeholder="0.00"
            value={raffle}
            onChange={(e) => setRaffle(e.target.value)}
            className="w-full bg-white border border-[#E2E8F0] rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0da34c] transition-all h-11"
          />
        </div>

        {/* Bidding Cycle Duration Presets */}
        <div className="flex flex-col pt-1">
          <label className="text-xs font-semibold text-slate-500 mb-2 font-sans flex items-center gap-1.5">
            <MdSchedule className="w-4 h-4 text-[#0da34c]" />
            <span>Bidding Cycle Duration</span>
          </label>
          <div className="grid grid-cols-4 gap-2">
            {CYCLE_PRESETS.map((preset) => {
              const selected = cyclePreset === preset.minutes;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setCyclePreset(preset.minutes)}
                  className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    selected
                      ? "bg-[#0da34c] text-white border-[#0da34c] shadow-xs"
                      : "bg-white text-slate-600 border-[#E2E8F0] hover:border-[#0da34c]/50 hover:bg-emerald-50/30"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {cyclePreset === -1 && (
            <div className="grid grid-cols-3 gap-2.5 mt-2.5 p-3 rounded-xl bg-zinc-50 border border-[#E2E8F0]">
              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">Days</label>
                <input
                  type="number"
                  min="0"
                  max="365"
                  value={customDays}
                  onChange={(e) => setCustomDays(Math.max(0, parseInt(e.target.value, 10) || 0))}
                  className="w-full bg-white border border-[#E2E8F0] rounded-lg px-3 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0da34c]"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">Hours</label>
                <input
                  type="number"
                  min="0"
                  max="23"
                  value={customHours}
                  onChange={(e) => setCustomHours(Math.max(0, Math.min(23, parseInt(e.target.value, 10) || 0)))}
                  className="w-full bg-white border border-[#E2E8F0] rounded-lg px-3 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0da34c]"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">Minutes</label>
                <input
                  type="number"
                  min="0"
                  max="59"
                  value={customMinutes}
                  onChange={(e) => setCustomMinutes(Math.max(0, Math.min(59, parseInt(e.target.value, 10) || 0)))}
                  className="w-full bg-white border border-[#E2E8F0] rounded-lg px-3 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0da34c]"
                />
              </div>
            </div>
          )}
        </div>

        {/* Featured Position Duration Presets */}
        <div className="flex flex-col">
          <label className="text-xs font-semibold text-slate-500 mb-2 font-sans flex items-center gap-1.5">
            <MdEmojiEvents className="w-4 h-4 text-amber-500" />
            <span>Featured Position Duration (for Winners)</span>
          </label>
          <div className="grid grid-cols-4 gap-2">
            {FEATURED_PRESETS.map((preset) => {
              const selected = featuredPreset === preset.minutes;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setFeaturedPreset(preset.minutes)}
                  className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                    selected
                      ? "bg-[#0da34c] text-white border-[#0da34c] shadow-xs"
                      : "bg-white text-slate-600 border-[#E2E8F0] hover:border-[#0da34c]/50 hover:bg-emerald-50/30"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {featuredPreset === -1 && (
            <div className="grid grid-cols-2 gap-2.5 mt-2.5 p-3 rounded-xl bg-zinc-50 border border-[#E2E8F0]">
              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">Days</label>
                <input
                  type="number"
                  min="0"
                  max="365"
                  value={customFeatDays}
                  onChange={(e) => setCustomFeatDays(Math.max(0, parseInt(e.target.value, 10) || 0))}
                  className="w-full bg-white border border-[#E2E8F0] rounded-lg px-3 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0da34c]"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">Hours</label>
                <input
                  type="number"
                  min="0"
                  max="23"
                  value={customFeatHours}
                  onChange={(e) => setCustomFeatHours(Math.max(0, Math.min(23, parseInt(e.target.value, 10) || 0)))}
                  className="w-full bg-white border border-[#E2E8F0] rounded-lg px-3 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0da34c]"
                />
              </div>
            </div>
          )}
        </div>

        {/* Auto-Renew Switch */}
        <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200">
          <div className="flex items-start gap-2.5">
            <div className="p-1.5 rounded-lg bg-[#0da34c]/10 text-[#0da34c] mt-0.5">
              <MdAutorenew className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-800">
                Auto-Restart Every Cycle
              </p>
              <p className="text-[11px] text-[#6D6D6D] leading-snug mt-0.5">
                {autoRenew
                  ? `Finalizes winners every ${formatDurationLabel(resolvedCycleMinutes)} & starts the next round automatically.`
                  : "Single cycle only. Bidding will stop after this cycle ends."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAutoRenew((v) => !v)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              autoRenew ? "bg-[#0da34c]" : "bg-gray-300"
            }`}
            aria-label="Toggle auto-restart cycle"
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                autoRenew ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Summary Preview */}
      <div className="text-[11px] text-slate-600 bg-zinc-50 border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 flex items-center justify-between">
        <span>
          Cycle: <strong className="text-slate-800">{formatDurationLabel(resolvedCycleMinutes)}</strong>
        </span>
        <span>•</span>
        <span>
          Featured: <strong className="text-slate-800">{formatDurationLabel(resolvedFeaturedMinutes)}</strong>
        </span>
        <span>•</span>
        <span className={autoRenew ? "text-[#0da34c] font-bold" : "text-slate-500 font-semibold"}>
          {autoRenew ? "Auto-Loop ON" : "One-Time"}
        </span>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4 justify-between pt-1">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 border border-[#0da34c] text-[#0da34c] hover:bg-[#e8f5e9]/30 rounded-xl py-2.5 text-sm font-bold transition-all h-11 cursor-pointer font-sans bg-white"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handlePublish}
          className="flex-1 bg-[#0da34c] hover:bg-[#0da34c]/95 text-white rounded-xl py-2.5 text-sm font-bold transition-all h-11 cursor-pointer shadow-sm font-sans"
        >
          {liveSession?.status === "ACTIVE" ? "Save Changes" : "Start Bidding"}
        </button>
      </div>
    </div>
  );
}

export default function BiddingConfigModal({
  isOpen,
  onClose,
  onPublish,
  currentConfig,
  automationConfig,
}: BiddingConfigModalProps) {
  const { data: biddingResponse } = useQuery({
    queryKey: ["currentBidding"],
    queryFn: () => fetchCurrentBidding(),
    enabled: isOpen,
  });

  const livePayload = React.useMemo(() => {
    const raw = biddingResponse?.data as { data?: CurrentBiddingShape } | CurrentBiddingShape | undefined;
    if (raw && typeof raw === "object" && "data" in raw && raw.data) {
      return raw.data;
    }
    return (raw as CurrentBiddingShape) || null;
  }, [biddingResponse]);

  const liveSession = React.useMemo(() => {
    if (livePayload && livePayload.id) return livePayload;
    if (currentConfig && currentConfig.id) return currentConfig;
    return null;
  }, [livePayload, currentConfig]);

  const liveAutomation = React.useMemo(() => {
    return livePayload?.automation || automationConfig || currentConfig?.automation || null;
  }, [livePayload, automationConfig, currentConfig]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      showCloseButton={false}
      size="xl"
      className="!max-w-2xl"
    >
      {isOpen && (
        <BiddingConfigForm
          key={`${liveSession?.id || "new"}-${liveAutomation?.updated_at || "0"}`}
          onClose={onClose}
          onPublish={onPublish}
          liveSession={liveSession}
          liveAutomation={liveAutomation}
        />
      )}
    </Modal>
  );
}
