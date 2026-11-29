"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { MdAdd, MdEdit } from "react-icons/md";
import { BiddingSlotDetail, fetchCurrentBidding } from "@/services/bidding.service";

interface CurrentMinBidsCardProps {
  isConfigured?: boolean;
  onOpenConfigModal?: () => void;
}

export default function CurrentMinBidsCard({
  isConfigured: externalIsConfigured,
  onOpenConfigModal,
}: CurrentMinBidsCardProps) {
  // Call current bidding GET API /api/v1/dashboard/bidding/current/
  const { data: biddingResponse, isLoading } = useQuery({
    queryKey: ["currentBidding"],
    queryFn: () => fetchCurrentBidding(),
  });

  const apiData = React.useMemo(() => {
    if (!biddingResponse) return null;
    const res = biddingResponse.data;
    if (res?.data && typeof res.data === "object" && ("slot_1_min_price" in res.data || "slots" in res.data || "automation" in res.data)) {
      return res.data;
    }
    if (res?.data?.data && typeof res.data.data === "object" && ("slot_1_min_price" in res.data.data || "slots" in res.data.data || "automation" in res.data.data)) {
      return res.data.data;
    }
    if (res && typeof res === "object" && ("slot_1_min_price" in res || "slots" in res || "automation" in res)) {
      return res;
    }
    return res?.data || res || null;
  }, [biddingResponse]);

  const automation = apiData?.automation || null;
  const priceSource = apiData?.id ? apiData : automation || apiData;

  // Extract slot prices strictly from live API response (or saved automation defaults)
  const slot1 = priceSource?.slot_1_min_price ?? priceSource?.slot1_min ?? priceSource?.slot1Min ?? "0.00";
  const slot2 = priceSource?.slot_2_min_price ?? priceSource?.slot2_min ?? priceSource?.slot2Min ?? "0.00";
  const slot3 = priceSource?.slot_3_min_price ?? priceSource?.slot3_min ?? priceSource?.slot3Min ?? "0.00";
  const slot4 = priceSource?.slot_4_min_price ?? priceSource?.slot4_min ?? priceSource?.slot4Min ?? "0.00";

  // Slot 5 from live API response slots array
  const slot5Obj = Array.isArray(apiData?.slots)
    ? apiData.slots.find((s: BiddingSlotDetail) => s.slot_number === 5)
    : null;
  const slot5 = slot5Obj?.minimum_price ?? priceSource?.ticket_price ?? "0.00";

  const rafflePrice = priceSource?.ticket_price ?? priceSource?.raffle_price ?? priceSource?.rafflePrice ?? "0.00";

  const isConfigured = externalIsConfigured ?? Boolean(apiData && (apiData.slot_1_min_price || apiData.id || automation?.id));

  const formatCycle = (minutes?: number | null) => {
    if (!minutes || minutes <= 0) return "24 Hours";
    const days = Math.floor(minutes / 1440);
    const hrs = Math.floor((minutes % 1440) / 60);
    const mins = minutes % 60;
    const parts: string[] = [];
    if (days > 0) parts.push(`${days}d`);
    if (hrs > 0) parts.push(`${hrs}h`);
    if (mins > 0) parts.push(`${mins}m`);
    return parts.join(" ") || "1m";
  };

  const cycleMinutes = automation?.cycle_duration_minutes ?? apiData?.cycle_duration_minutes ?? 1440;
  const featuredMinutes = automation?.featured_duration_minutes ?? cycleMinutes;
  const autoRenewEnabled = Boolean(automation?.auto_renew);

  if (isLoading) {
    return (
      <div className="bg-white border border-border p-6 rounded-2xl shadow-sm flex flex-col justify-between animate-pulse">
        <div>
          <div className="flex items-center justify-between mb-6">
            <div className="h-6 bg-zinc-200 rounded w-1/3"></div>
            <div className="h-8 bg-zinc-200 rounded w-24"></div>
          </div>
          <div className="space-y-4">
            <div className="h-5 bg-zinc-100 rounded w-full"></div>
            <div className="h-5 bg-zinc-100 rounded w-full"></div>
            <div className="h-5 bg-zinc-100 rounded w-full"></div>
            <div className="h-5 bg-zinc-100 rounded w-full"></div>
            <div className="h-5 bg-zinc-100 rounded w-full"></div>
          </div>
        </div>
        <div className="pt-6 border-t border-zinc-100 mt-6 space-y-4">
          <div className="h-4 bg-zinc-100 rounded w-1/4"></div>
          <div className="h-5 bg-zinc-100 rounded w-full"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-border p-6 rounded-2xl shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-slate-800 font-sans">
            Current Bid
          </h3>

          {/* Setup / Modify Action green button */}
          <button
            onClick={onOpenConfigModal}
            className="inline-flex items-center gap-1.5 bg-[#0da34c] hover:bg-[#0da34c]/95 text-white text-xs font-bold px-3 py-2 rounded-lg shadow-sm transition-all cursor-pointer focus:outline-none"
          >
            {isConfigured ? (
              <>
                <MdEdit className="w-3.5 h-3.5" />
                <span>Modify Bids</span>
              </>
            ) : (
              <>
                <MdAdd className="w-3.5 h-3.5" />
                <span>Set Up Bids</span>
              </>
            )}
          </button>
        </div>

        {/* Active Min Bids Value settings list */}
        <div className="space-y-4">
          <div className="flex justify-between items-center py-2 border-b border-zinc-100 text-sm">
            <span className="text-[#6D6D6D] font-medium font-sans">Slot 1 (Top Position)</span>
            <span className="font-bold text-slate-800">${slot1}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-zinc-100 text-sm">
            <span className="text-[#6D6D6D] font-medium font-sans">Slot 2 (2nd Position)</span>
            <span className="font-bold text-slate-800">${slot2}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-zinc-100 text-sm">
            <span className="text-[#6D6D6D] font-medium font-sans">Slot 3 (3rd Position)</span>
            <span className="font-bold text-slate-800">${slot3}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-zinc-100 text-sm">
            <span className="text-[#6D6D6D] font-medium font-sans">Slot 4 (4th Position)</span>
            <span className="font-bold text-slate-800">${slot4}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-zinc-100 text-sm">
            <span className="text-[#6D6D6D] font-medium font-sans">Slot 5 (5th Position)</span>
            <span className="font-bold text-slate-800">${slot5}</span>
          </div>
        </div>
      </div>

      {/* Ticket pricing & Automation schedule details */}
      <div className="pt-6 border-t border-zinc-100 mt-6 space-y-3">
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide">
          Raffle & Automation
        </h4>
        <div className="flex justify-between items-center text-sm">
          <span className="text-[#6D6D6D] font-medium font-sans">Ticket Price</span>
          <span className="font-bold text-slate-800">${rafflePrice}</span>
        </div>
        <div className="flex justify-between items-center text-sm">
          <span className="text-[#6D6D6D] font-medium font-sans">Cycle Duration</span>
          <span className="font-bold text-slate-800">{formatCycle(cycleMinutes)}</span>
        </div>
        <div className="flex justify-between items-center text-sm">
          <span className="text-[#6D6D6D] font-medium font-sans">Featured Window</span>
          <span className="font-bold text-slate-800">{formatCycle(featuredMinutes)}</span>
        </div>
        <div className="flex justify-between items-center text-sm">
          <span className="text-[#6D6D6D] font-medium font-sans">Auto-Restart</span>
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
              autoRenewEnabled
                ? "bg-emerald-50 text-[#0da34c] border border-emerald-200"
                : "bg-slate-100 text-slate-600 border border-slate-200"
            }`}
          >
            {autoRenewEnabled ? "Enabled" : "Disabled"}
          </span>
        </div>
      </div>
    </div>
  );
}
