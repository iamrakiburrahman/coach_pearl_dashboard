"use client";

import * as React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  MdGavel,
  MdHistory,
  MdAdd,
  MdAutorenew,
  MdSchedule,
  MdEdit,
  MdPowerSettingsNew,
} from "react-icons/md";
import {
  fetchCurrentBidding,
  saveBiddingConfig,
  toggleBiddingSystem,
  BiddingPayload,
} from "@/services/bidding.service";
import BiddingSkeleton from "./components/BiddingSkeleton";
import BidsSlotsTable from "./components/BidsSlotsTable";
import CurrentMinBidsCard from "./components/CurrentMinBidsCard";
import BiddersLedgerTable from "./components/BiddersLedgerTable";
import BiddingConfigModal from "./components/BiddingConfigModal";
import BiddingSessionsTable from "./components/BiddingSessionsTable";
import { Button } from "@/components/ui/button";

function formatRemainingTime(endDateStr?: string | null, nowMs?: number): string {
  if (!endDateStr || !nowMs) return "—";
  const endMs = new Date(endDateStr).getTime();
  if (isNaN(endMs)) return "—";
  const diff = Math.max(0, endMs - nowMs);
  if (diff === 0) return "Resetting soon...";
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (days > 0) return `${days}d ${hours}h ${minutes}m`;
  return `${String(hours).padStart(2, "0")}h ${String(minutes).padStart(2, "0")}m ${String(seconds).padStart(2, "0")}s`;
}

function formatDurationBadge(minutes?: number | null): string {
  if (!minutes || minutes <= 0) return "24 Hours";
  if (minutes === 1440) return "24 Hours";
  if (minutes === 10080) return "1 Week";
  const days = Math.floor(minutes / 1440);
  const hrs = Math.floor((minutes % 1440) / 60);
  const mins = minutes % 60;
  const parts: string[] = [];
  if (days > 0) parts.push(`${days}d`);
  if (hrs > 0) parts.push(`${hrs}h`);
  if (mins > 0) parts.push(`${mins}m`);
  return parts.join(" ") || "1m";
}

export default function BiddingManagementPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = React.useState<"active" | "history">("active");
  const [isConfigModalOpen, setIsConfigModalOpen] = React.useState(false);
  const [isToggling, setIsToggling] = React.useState(false);
  const [activeSlotNumber, setActiveSlotNumber] = React.useState<number | null>(null);
  const [activeSlotTitle, setActiveSlotTitle] = React.useState<string | null>(null);
  const [nowMs, setNowMs] = React.useState<number>(() => Date.now());

  // Query live bidding endpoint /api/v1/dashboard/bidding/current/
  const { data: biddingResponse, isLoading: isBiddingLoading } = useQuery({
    queryKey: ["currentBidding"],
    queryFn: () => fetchCurrentBidding(),
    refetchInterval: 30000,
  });

  const apiData = biddingResponse?.data?.data || biddingResponse?.data;
  const automation = apiData?.automation || null;
  const hasActiveSession = Boolean(apiData && apiData.id && apiData.status === "ACTIVE");
  const isBiddingOnline = hasActiveSession || Boolean(automation?.is_enabled);
  const isAutoRenew = Boolean(automation?.auto_renew);
  const cycleMinutes = automation?.cycle_duration_minutes ?? apiData?.cycle_duration_minutes ?? 1440;

  // Live countdown ticker when an active session is running
  React.useEffect(() => {
    if (!hasActiveSession) return;
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, [hasActiveSession]);

  // Extract live slots array from API response
  const liveSlots = React.useMemo(() => {
    if (Array.isArray(apiData?.slots) && apiData.slots.length > 0) {
      return apiData.slots;
    }
    return [];
  }, [apiData]);

  // Toggle Bidding System Online / Offline via backend
  const handleToggleBidding = async () => {
    if (isToggling) return;
    const nextState = !isBiddingOnline;
    setIsToggling(true);
    try {
      const res = await toggleBiddingSystem(nextState);
      if (res.success) {
        toast.success(
          nextState
            ? "Bidding is now online and active!"
            : "Bidding has been turned offline and current session finalized."
        );
        await queryClient.invalidateQueries({ queryKey: ["currentBidding"] });
        await queryClient.refetchQueries({ queryKey: ["currentBidding"] });
        await queryClient.invalidateQueries({ queryKey: ["biddingSessions"] });
      } else {
        toast.error(res.message || "Failed to update bidding status");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "An error occurred while toggling bidding";
      toast.error(msg);
    } finally {
      setIsToggling(false);
    }
  };

  // Handle configuration publish (POST if no active session, PATCH if modifying active session)
  const handleConfigPublish = async (payload: BiddingPayload) => {
    try {
      const existingActiveId = hasActiveSession ? apiData?.id : undefined;
      const res = await saveBiddingConfig(payload, Boolean(existingActiveId), existingActiveId);
      if (res.success) {
        toast.success(
          existingActiveId
            ? "Bidding configuration & automation updated!"
            : "Bidding session started & automation enabled!"
        );
        setIsConfigModalOpen(false);
        await queryClient.invalidateQueries({ queryKey: ["currentBidding"] });
        await queryClient.refetchQueries({ queryKey: ["currentBidding"] });
        await queryClient.invalidateQueries({ queryKey: ["biddingSessions"] });
      } else {
        toast.error(res.message || "Failed to save bidding configuration");
      }
    } catch (err: unknown) {
      console.error("Failed to publish bidding config:", err);
      const msg = err instanceof Error ? err.message : "An error occurred while publishing bidding config";
      toast.error(msg);
    }
  };

  return (
    <div className="space-y-6 font-sans animate-in fade-in duration-300">
      {/* ── Top Tabs: Active Session vs Previous Sessions ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-border p-2.5 rounded-2xl shadow-xs">
        <div className="flex items-center gap-1.5 p-1 bg-zinc-100/80 rounded-xl">
          <button
            type="button"
            onClick={() => {
              setActiveTab("active");
              setActiveSlotNumber(null);
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === "active"
                ? "bg-white text-slate-800 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <MdGavel className={`w-4 h-4 ${activeTab === "active" ? "text-primary" : "text-slate-400"}`} />
            <span>Active Session</span>
            {hasActiveSession && (
              <span className="w-2 h-2 rounded-full bg-[#0da34c] animate-pulse" title="Active session online" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("history");
              setActiveSlotNumber(null);
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === "history"
                ? "bg-white text-slate-800 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <MdHistory className={`w-4 h-4 ${activeTab === "history" ? "text-primary" : "text-slate-400"}`} />
            <span>Previous Bidding Sessions</span>
          </button>
        </div>

        <div className="flex items-center gap-2 px-1">
          <Button
            variant="default"
            size="sm"
            onClick={() => setIsConfigModalOpen(true)}
            className="h-9 px-4 gap-1.5 text-xs font-bold shadow-xs cursor-pointer"
          >
            {hasActiveSession ? (
              <>
                <MdEdit className="w-4 h-4" />
                <span>Configure Automation</span>
              </>
            ) : (
              <>
                <MdAdd className="w-4 h-4" />
                <span>Start Bidding Session</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* ── Live Automation & Countdown Banner ── */}
      {!isBiddingLoading && activeTab === "active" && (
        <div className="bg-white border border-border rounded-2xl p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                hasActiveSession
                  ? "bg-emerald-50 text-[#0da34c] border-emerald-200"
                  : "bg-rose-50 text-rose-700 border-rose-200"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  hasActiveSession ? "bg-[#0da34c] animate-pulse" : "bg-rose-500"
                }`}
              />
              {hasActiveSession ? "Bidding Online" : "Bidding Offline"}
            </span>

            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                isAutoRenew
                  ? "bg-emerald-50/70 text-emerald-800 border-emerald-200"
                  : "bg-slate-100 text-slate-600 border-slate-200"
              }`}
            >
              <MdAutorenew className="w-3.5 h-3.5" />
              {isAutoRenew
                ? `Auto-Restarts every ${formatDurationBadge(cycleMinutes)}`
                : "Auto-Restart Off"}
            </span>

            {hasActiveSession && apiData?.bidding_end_date && (
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-600 font-medium">
                <MdSchedule className="w-4 h-4 text-[#0da34c]" />
                <span>Cycle resets in:</span>
                <strong className="text-slate-800 font-mono">
                  {formatRemainingTime(apiData.bidding_end_date, nowMs)}
                </strong>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isToggling}
              onClick={handleToggleBidding}
              className={`h-8 px-3 text-xs font-bold gap-1.5 cursor-pointer ${
                isBiddingOnline
                  ? "border-rose-200 text-rose-600 hover:bg-rose-50"
                  : "border-emerald-200 text-[#0da34c] hover:bg-emerald-50"
              }`}
            >
              <MdPowerSettingsNew className="w-3.5 h-3.5" />
              <span>
                {isToggling
                  ? "Updating..."
                  : isBiddingOnline
                  ? "Turn Bidding Offline"
                  : "Turn Bidding Online"}
              </span>
            </Button>
          </div>
        </div>
      )}

      {/* ── Main Tab Contents ── */}
      {activeTab === "active" ? (
        isBiddingLoading ? (
          <BiddingSkeleton />
        ) : (
          <>
            {activeSlotNumber === null ? (
              /* VIEW 1: Main Bidding slots table and current min bids card */
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <BidsSlotsTable
                  mainid={apiData?.id}
                  slots={liveSlots}
                  biddingOn={isBiddingOnline}
                  isToggling={isToggling}
                  onToggleBidding={handleToggleBidding}
                  onSelectSlotDetails={(slotNum, slotTitle) => {
                    setActiveSlotNumber(slotNum);
                    setActiveSlotTitle(slotTitle);
                  }}
                />

                <CurrentMinBidsCard
                  isConfigured={hasActiveSession}
                  onOpenConfigModal={() => setIsConfigModalOpen(true)}
                />
              </div>
            ) : (
              /* VIEW 2: Separate Bidders Ledger Table */
              <BiddersLedgerTable
                mainid={apiData?.id}
                slotNumber={activeSlotNumber}
                slotTitle={activeSlotTitle || `Slot ${activeSlotNumber}`}
                onBack={() => {
                  setActiveSlotNumber(null);
                  setActiveSlotTitle(null);
                }}
              />
            )}
          </>
        )
      ) : (
        /* TAB 2: All previous and historical bidding sessions table */
        <BiddingSessionsTable onCreateNew={() => setIsConfigModalOpen(true)} />
      )}

      {/* Configuration modal overlay component */}
      <BiddingConfigModal
        isOpen={isConfigModalOpen}
        onClose={() => setIsConfigModalOpen(false)}
        onPublish={handleConfigPublish}
        currentConfig={apiData}
        automationConfig={automation}
      />
    </div>
  );
}
