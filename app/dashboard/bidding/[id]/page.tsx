"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  MdArrowBack,
  MdCheckCircle,
  MdHourglassEmpty,
  MdCalendarToday,
  MdEmojiEvents,
  MdPeople,
  MdConfirmationNumber,
  MdGavel,
  MdRefresh,
  MdLocalActivity,
  MdWarning,
} from "react-icons/md";
import {
  fetchBiddingSessionById,
  finalizeBiddingSession,
  BiddingSessionDetail,
  BiddingSlotDetail,
} from "@/services/bidding.service";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import BiddersLedgerTable from "../components/BiddersLedgerTable";

function formatDate(dateStr?: string | null) {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateStr;
  }
}

function StatusBadge({ status }: { status: string }) {
  const norm = (status || "").toUpperCase();
  switch (norm) {
    case "ACTIVE":
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-[#0da34c] border border-emerald-200">
          <span className="w-2 h-2 rounded-full bg-[#0da34c] animate-pulse" />
          ACTIVE
        </span>
      );
    case "CLOSED":
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
          <span className="w-2 h-2 rounded-full bg-slate-400" />
          CLOSED
        </span>
      );
    case "DRAFT":
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
          <span className="w-2 h-2 rounded-full bg-amber-500" />
          DRAFT
        </span>
      );
    case "CANCELLED":
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
          <span className="w-2 h-2 rounded-full bg-rose-500" />
          CANCELLED
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-zinc-100 text-slate-600">
          {status}
        </span>
      );
  }
}

export default function BiddingSessionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const id = String(params?.id || "");

  const [activeSlotNumber, setActiveSlotNumber] = React.useState<number>(1);
  const [isFinalizeModalOpen, setIsFinalizeModalOpen] = React.useState(false);
  const [isFinalizing, setIsFinalizing] = React.useState(false);

  // Fetch session details by ID: GET /api/v1/dashboard/bidding/<uuid:pk>/
  const {
    data: sessionResponse,
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ["biddingSessionDetail", id],
    queryFn: () => fetchBiddingSessionById(id),
    enabled: Boolean(id),
  });

  const session: BiddingSessionDetail | null =
    sessionResponse?.data?.data || sessionResponse?.data || null;

  // Handle finalize session
  const handleFinalize = async () => {
    if (!id) return;
    setIsFinalizing(true);
    try {
      const res = await finalizeBiddingSession(id);
      if (res.success) {
        toast.success("Bidding session finalized successfully! Winners have been selected.");
        setIsFinalizeModalOpen(false);
        await queryClient.invalidateQueries({ queryKey: ["biddingSessionDetail", id] });
        await queryClient.invalidateQueries({ queryKey: ["biddingSessions"] });
        await queryClient.invalidateQueries({ queryKey: ["currentBidding"] });
        refetch();
      } else {
        toast.error(res.message || "Failed to finalize bidding session");
      }
    } catch (err: any) {
      console.error("Error finalizing bidding session:", err);
      toast.error(err?.message || "An unexpected error occurred while finalizing");
    } finally {
      setIsFinalizing(false);
    }
  };

  // Derive slots array
  const slots: BiddingSlotDetail[] = React.useMemo(() => {
    if (Array.isArray(session?.slots) && session.slots.length > 0) {
      return session.slots;
    }
    // Fallback synthesize 5 slots from session min prices if slots array is absent
    if (session) {
      return [
        {
          id: `${session.id}-slot-1`,
          slot_number: 1,
          slot_type: "BIDDING",
          minimum_price: session.slot_1_min_price || "0.00",
          total_bids_count: 0,
        },
        {
          id: `${session.id}-slot-2`,
          slot_number: 2,
          slot_type: "BIDDING",
          minimum_price: session.slot_2_min_price || "0.00",
          total_bids_count: 0,
        },
        {
          id: `${session.id}-slot-3`,
          slot_number: 3,
          slot_type: "BIDDING",
          minimum_price: session.slot_3_min_price || "0.00",
          total_bids_count: 0,
        },
        {
          id: `${session.id}-slot-4`,
          slot_number: 4,
          slot_type: "BIDDING",
          minimum_price: session.slot_4_min_price || "0.00",
          total_bids_count: 0,
        },
        {
          id: `${session.id}-slot-5`,
          slot_number: 5,
          slot_type: "LOTTERY",
          minimum_price: session.ticket_price || "0.00",
          total_bids_count: session.total_tickets_sold || 0,
        },
      ];
    }
    return [];
  }, [session]);

  const activeSlot = slots.find((s) => s.slot_number === activeSlotNumber) || slots[0];
  const isFinalized = Boolean(session?.is_finalized);

  if (isLoading) {
    return (
      <div className="space-y-6 font-sans p-2 animate-in fade-in duration-300">
        <div className="bg-white border border-border p-6 rounded-2xl animate-pulse space-y-4">
          <div className="h-4 bg-zinc-100 rounded w-32" />
          <div className="h-7 bg-zinc-100 rounded w-72" />
          <div className="h-4 bg-zinc-100 rounded w-96" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 bg-white border border-border rounded-xl p-4 animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-5 gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-28 bg-white border border-border rounded-xl p-4 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="bg-white border border-border rounded-2xl p-12 text-center font-sans">
        <div className="max-w-md mx-auto space-y-4">
          <div className="p-3.5 rounded-full bg-rose-50 text-rose-600 inline-flex">
            <MdWarning className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">Bidding Session Not Found</h3>
          <p className="text-xs text-[#6D6D6D]">
            The requested bidding session with ID <code className="text-slate-800 font-mono">{id}</code> could not be found or you don&apos;t have permission to view it.
          </p>
          <Button
            variant="default"
            size="sm"
            onClick={() => router.push("/dashboard/bidding")}
            className="mt-2"
          >
            Back to Bidding Management
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans animate-in fade-in duration-300">
      {/* ── Top Navigation & Session Header ── */}
      <div className="bg-white border border-border p-6 rounded-2xl shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <button
            onClick={() => router.push("/dashboard/bidding")}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0da34c] hover:underline cursor-pointer focus:outline-none"
          >
            <MdArrowBack className="w-4 h-4" />
            <span>Back to Bidding Sessions</span>
          </button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="h-8 px-2.5 gap-1.5 text-xs text-slate-700 border-border"
          >
            <MdRefresh className={`w-3.5 h-3.5 ${isFetching ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </Button>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-2 border-t border-border">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
              <h2 className="text-xl font-black text-slate-800 tracking-tight">
                {session.title || "Bidding Session"}
              </h2>
              <StatusBadge status={session.status} />
              {isFinalized ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                  <MdCheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                  Finalized on {formatDate(session.finalized_at)}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">
                  <MdHourglassEmpty className="w-3.5 h-3.5 text-slate-400" />
                  Pending Finalization
                </span>
              )}
            </div>

            <p className="text-xs text-[#6D6D6D] flex flex-wrap items-center gap-2">
              <span>Session ID:</span>
              <code className="bg-zinc-100 px-2 py-0.5 rounded text-slate-700 font-mono text-[11px]">
                {session.id}
              </code>
              {session.created_by_email && (
                <>
                  <span>•</span>
                  <span>Created by {session.created_by_email}</span>
                </>
              )}
            </p>
          </div>

          {/* Action: Finalize Session Button */}
          {!isFinalized && session.status !== "CANCELLED" && (
            <Button
              variant="default"
              size="md"
              onClick={() => setIsFinalizeModalOpen(true)}
              className="h-10 px-5 gap-2 text-xs font-bold shadow-md cursor-pointer self-start lg:self-center"
            >
              <MdEmojiEvents className="w-4 h-4" />
              <span>Finalize Bidding Session</span>
            </Button>
          )}
        </div>
      </div>

      {/* ── Overview Metrics Grid ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Total Bids */}
        <div className="bg-white border border-border rounded-xl p-4 shadow-sm flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-50 text-[#0da34c]">
            <MdGavel className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-[#6D6D6D] uppercase tracking-wider block">
              Total Bids Placed
            </span>
            <span className="text-lg font-black text-slate-800">
              {session.total_bids_count ?? 0}
            </span>
          </div>
        </div>

        {/* Metric 2: Total Lottery Tickets */}
        <div className="bg-white border border-border rounded-xl p-4 shadow-sm flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600">
            <MdConfirmationNumber className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-[#6D6D6D] uppercase tracking-wider block">
              Lottery Tickets Sold
            </span>
            <span className="text-lg font-black text-slate-800">
              {session.total_tickets_sold ?? 0}
            </span>
          </div>
        </div>

        {/* Metric 3: Bidding Window */}
        <div className="bg-white border border-border rounded-xl p-4 shadow-sm flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
            <MdCalendarToday className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-bold text-[#6D6D6D] uppercase tracking-wider block">
              Bidding Window
            </span>
            <span className="text-xs font-bold text-slate-800 block truncate" title={`${formatDate(session.bidding_start_date)} - ${formatDate(session.bidding_end_date)}`}>
              {formatDate(session.bidding_start_date)} – {formatDate(session.bidding_end_date)}
            </span>
          </div>
        </div>

        {/* Metric 4: Featured Window */}
        <div className="bg-white border border-border rounded-xl p-4 shadow-sm flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
            <MdEmojiEvents className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-bold text-[#6D6D6D] uppercase tracking-wider block">
              Featured Slot Window
            </span>
            <span className="text-xs font-bold text-slate-800 block truncate" title={`${formatDate(session.featured_start_date)} - ${formatDate(session.featured_end_date)}`}>
              {formatDate(session.featured_start_date)} – {formatDate(session.featured_end_date)}
            </span>
          </div>
        </div>
      </div>

      {/* ── 5 Slot Selector Section ── */}
      <div className="bg-white border border-border p-6 rounded-2xl shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-3">
          <div>
            <h3 className="text-base font-extrabold text-slate-800">
              Session Slots & Participant Users
            </h3>
            <p className="text-xs text-[#6D6D6D] mt-0.5">
              Click any of the 5 slots below to inspect participating coaches and submitted bids or purchased lottery tickets.
            </p>
          </div>
          <span className="text-xs font-bold text-[#0da34c] bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-100 self-start sm:self-auto">
            Viewing: Slot {activeSlotNumber} ({activeSlotNumber === 5 ? "Lottery Draw" : "Competitive Bidding"})
          </span>
        </div>

        {/* 5 Interactive Slot Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-1">
          {slots.map((slot) => {
            const isSelected = slot.slot_number === activeSlotNumber;
            const isLottery = slot.slot_type === "LOTTERY" || slot.slot_number === 5;
            const winningCoachName =
              slot.winning_coach?.name ||
              slot.winning_coach?.full_name ||
              (typeof slot.winning_coach === "string" ? slot.winning_coach : null);

            return (
              <button
                key={slot.slot_number}
                type="button"
                onClick={() => setActiveSlotNumber(slot.slot_number)}
                className={`
                  p-4 rounded-xl border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between relative
                  ${
                    isSelected
                      ? "border-[#0da34c] bg-emerald-50/40 ring-2 ring-[#0da34c]/20 shadow-md"
                      : "border-border bg-white hover:border-[#0da34c]/50 hover:bg-zinc-50/50"
                  }
                `}
              >
                {/* Active Indicator Pin */}
                {isSelected && (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#0da34c] text-white flex items-center justify-center text-[10px] shadow-sm">
                    ✓
                  </span>
                )}

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-extrabold text-slate-800">
                      Slot {slot.slot_number}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isLottery
                          ? "bg-purple-100 text-purple-700"
                          : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      {isLottery ? "Lottery" : "Bidding"}
                    </span>
                  </div>

                  <div className="space-y-1 mb-3">
                    <div className="flex justify-between items-baseline text-xs">
                      <span className="text-[#6D6D6D]">
                        {isLottery ? "Ticket Price:" : "Min Bid:"}
                      </span>
                      <span className="font-extrabold text-slate-800">
                        ${slot.minimum_price}
                      </span>
                    </div>

                    {!isLottery && (
                      <div className="flex justify-between items-baseline text-xs">
                        <span className="text-[#6D6D6D]">Top Bid:</span>
                        <span className="font-extrabold text-[#0da34c]">
                          {slot.current_top_bid ? `$${slot.current_top_bid}` : "—"}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-2 border-t border-border/60 flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-slate-600 flex items-center gap-1">
                    <MdPeople className="w-3.5 h-3.5 text-primary" />
                    {isLottery
                      ? `${session.total_tickets_sold ?? slot.total_bids_count ?? 0} tkts`
                      : `${slot.total_bids_count ?? 0} bids`}
                  </span>

                  {winningCoachName && (
                    <span
                      className="text-emerald-700 font-bold flex items-center gap-0.5 truncate max-w-[80px]"
                      title={`Winner: ${winningCoachName}`}
                    >
                      <MdEmojiEvents className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span className="truncate">{winningCoachName}</span>
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Slot Users Table View (Reusing BiddersLedgerTable with hideBack) ── */}
      <div className="transition-all duration-300">
        <BiddersLedgerTable
          mainid={session.id}
          slotNumber={activeSlotNumber}
          slotTitle={
            activeSlotNumber === 5
              ? "Slot 5 (Lottery Draw)"
              : `Slot ${activeSlotNumber} (Competitive Bidding)`
          }
          hideBack={true}
        />
      </div>

      {/* ── Finalize Bidding Confirmation Modal ── */}
      <Modal
        isOpen={isFinalizeModalOpen}
        onClose={() => !isFinalizing && setIsFinalizeModalOpen(false)}
        size="md"
        showCloseButton={!isFinalizing}
      >
        <div className="p-2 space-y-4 font-sans text-left">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-full bg-amber-50 text-amber-600">
              <MdEmojiEvents className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800">
                Finalize Bidding Session?
              </h3>
              <p className="text-xs text-[#6D6D6D]">
                Session: {session.title || session.id}
              </p>
            </div>
          </div>

          <div className="bg-card/40 border border-border rounded-xl p-3.5 text-xs text-slate-700 space-y-2">
            <p className="font-semibold text-slate-800">
              This action will execute the following automated steps:
            </p>
            <ul className="list-disc list-inside space-y-1 text-slate-600">
              <li>Award Slots 1 through 4 to the highest valid bidder for each slot.</li>
              <li>Execute a random lottery draw from all purchased tickets for Slot 5.</li>
              <li>Mark this bidding session as <strong>CLOSED</strong> and <strong>FINALIZED</strong>.</li>
              <li>Assign featured coach placement for the upcoming featured window.</li>
            </ul>
          </div>

          <p className="text-xs text-rose-600 font-medium">
            ⚠️ Once finalized, bids and lottery ticket purchases can no longer be accepted.
          </p>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isFinalizing}
              onClick={() => setIsFinalizeModalOpen(false)}
              className="text-xs border-border"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="default"
              size="sm"
              disabled={isFinalizing}
              onClick={handleFinalize}
              className="text-xs font-bold gap-1.5"
            >
              {isFinalizing ? (
                <>
                  <MdRefresh className="w-4 h-4 animate-spin" />
                  <span>Finalizing Winners...</span>
                </>
              ) : (
                <>
                  <MdCheckCircle className="w-4 h-4" />
                  <span>Confirm & Finalize Now</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
