"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  MdArrowBack,
  MdSearch,
  MdClose,
  MdStar,
  MdConfirmationNumber,
  MdPeople,
  MdAttachMoney,
  MdLocalActivity,
  MdEmojiEvents,
} from "react-icons/md";
import { fetchSlotBidders, fetchLotteryTickets } from "@/services/bidding.service";

interface BiddersLedgerTableProps {
  mainid?: string;
  slotNumber?: number | string;
  slotnumber?: number | string;
  slotTitle?: string;
  onBack?: () => void;
  hideBack?: boolean;
}

/* ─── Skeleton row helper ──────────────────────────────────── */
function SkeletonRow({ cols }: { cols: number }) {
  return (
    <tr className="border-b border-border animate-pulse">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-6 py-4">
          <div className="h-4 bg-zinc-100 rounded-full w-full" />
        </td>
      ))}
    </tr>
  );
}

/* ─── Stat card for lottery summary ───────────────────────── */
function StatCard({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  accent: string;
}) {
  return (
    <div className="flex items-center gap-3 bg-white border border-border rounded-xl px-4 py-3 shadow-sm min-w-[160px]">
      <div className={`p-2 rounded-lg ${accent}`}>{icon}</div>
      <div>
        <p className="text-[11px] text-[#6D6D6D] font-medium uppercase tracking-wide">{label}</p>
        <p className="text-[15px] font-bold text-slate-800">{value}</p>
      </div>
    </div>
  );
}

/* ─── Main component ───────────────────────────────────────── */
export default function BiddersLedgerTable({
  mainid,
  slotNumber,
  slotnumber,
  slotTitle,
  onBack,
  hideBack = false,
}: BiddersLedgerTableProps) {
  const [searchQuery, setSearchQuery] = React.useState("");

  /* Normalise slot number */
  const rawSlotNum = slotNumber ?? slotnumber ?? 1;
  const cleanSlotNum =
    typeof rawSlotNum === "number"
      ? rawSlotNum
      : parseInt(String(rawSlotNum).replace(/[^0-9]/g, ""), 10) || 1;

  const isLotterySlot =
    cleanSlotNum === 5 || Boolean(slotTitle?.toLowerCase().includes("lottery"));

  /* ── Bidders query (slots 1-4) ── */
  const {
    data: biddersResponse,
    isLoading: isBiddersLoading,
  } = useQuery({
    queryKey: ["slotBidders", mainid, cleanSlotNum, searchQuery],
    queryFn: () =>
      fetchSlotBidders(mainid || "", cleanSlotNum, {
        search: searchQuery.trim() || undefined,
      }),
    enabled: Boolean(mainid) && !isLotterySlot,
  });

  /* ── Lottery tickets query (slot 5) ── */
  const {
    data: lotteryResponse,
    isLoading: isLotteryLoading,
  } = useQuery({
    queryKey: ["lotteryTickets", mainid, searchQuery],
    queryFn: () =>
      fetchLotteryTickets(mainid || "", {
        search: searchQuery.trim() || undefined,
      }),
    enabled: Boolean(mainid) && isLotterySlot,
  });

  const isLoading = isLotterySlot ? isLotteryLoading : isBiddersLoading;

interface BidderRecord {
  bid_id?: string;
  id?: string;
  amount?: string;
  bid_amount?: string;
  status?: string;
  created_at?: string;
  avatar?: string | null;
  rating?: string;
  coach_name?: string;
  coach?: {
    id?: string;
    name?: string;
    full_name?: string;
    email?: string | null;
    avatar?: string | null;
    rating?: string;
    verified?: boolean;
  };
}

  /* ── Normalise bidder list from real API shape ──
   * Response: { bidding_session_id, slot_number, bids_count, bids: [...] }
   */
  const { bidderList, bidsCount } = React.useMemo(() => {
    if (!biddersResponse) return { bidderList: [] as BidderRecord[], bidsCount: 0 };
    // httpClient response may be wrapped: { data: { bids: [...], bids_count: N } }
    const payload =
      biddersResponse.data?.data ?? biddersResponse.data ?? biddersResponse;

    const list: BidderRecord[] = Array.isArray(payload?.bids)
      ? payload.bids
      : Array.isArray(payload)
      ? payload
      : [];

    const count: number =
      payload?.bids_count ?? payload?.count ?? list.length;

    return { bidderList: list, bidsCount: count };
  }, [biddersResponse]);

  /* ── Normalise lottery data ── */
  const lotteryData = React.useMemo(() => {
    if (!lotteryResponse?.data) return null;
    const d = lotteryResponse.data?.data ?? lotteryResponse.data;
    return d as {
      bidding_session_id?: string;
      ticket_price?: string;
      total_tickets_sold?: number;
      total_revenue?: string;
      purchasers_summary?: Array<{
        coach_id: string;
        name: string;
        email: string;
        ticket_count: number;
        total_spent: string;
        is_winner: boolean;
      }>;
      tickets?: Array<{
        ticket_id: string;
        ticket_number: string;
        purchase_price: string;
        is_winner: boolean;
        created_at: string;
        coach: { id: string; name: string; email: string };
      }>;
    } | null;
  }, [lotteryResponse]);

  /* Filter purchasers / tickets client-side by search */
  const filteredPurchasers = React.useMemo(() => {
    if (!lotteryData?.purchasers_summary) return [];
    const q = searchQuery.toLowerCase();
    if (!q) return lotteryData.purchasers_summary;
    return lotteryData.purchasers_summary.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q)
    );
  }, [lotteryData, searchQuery]);

  const filteredTickets = React.useMemo(() => {
    if (!lotteryData?.tickets) return [];
    const q = searchQuery.toLowerCase();
    if (!q) return lotteryData.tickets;
    return lotteryData.tickets.filter(
      (t) =>
        t.ticket_number.toLowerCase().includes(q) ||
        t.coach?.name?.toLowerCase().includes(q) ||
        t.coach?.email?.toLowerCase().includes(q)
    );
  }, [lotteryData, searchQuery]);

  /* ── Helpers ── */
  const fmt = (d: string) =>
    new Date(d).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  /* ================================================================
     RENDER
  ================================================================ */
  return (
    <div className="space-y-6 font-sans animate-in fade-in duration-300">
      {/* ── Header card ── */}
      <div className="bg-white border border-border p-6 rounded-2xl shadow-sm">
        {!hideBack && onBack && (
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0da34c] hover:underline mb-5 cursor-pointer focus:outline-none"
          >
            <MdArrowBack className="w-4 h-4" />
            <span>Back to Bids</span>
          </button>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h3 className="text-lg font-bold text-slate-800">
            {isLotterySlot
              ? "🎟️ Lottery Tickets — Slot 5"
              : `Bidders List — ${slotTitle || `Slot No. ${cleanSlotNum}`}`}
          </h3>

          {/* Search */}
          <div className="relative w-full sm:max-w-xs">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <MdSearch className="w-5 h-5 text-[#0da34c]" />
            </span>
            <input
              type="text"
              placeholder={isLotterySlot ? "Search by coach or ticket…" : "Search coach name…"}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#f8faf8] border border-border rounded-xl pl-10 pr-8 py-2 text-[13px] text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all h-10"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-foreground/50 hover:text-foreground cursor-pointer"
              >
                <MdClose className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════════
          LOTTERY SLOT VIEW
      ════════════════════════════════════════════════════════════ */}
      {isLotterySlot ? (
        isLoading ? (
          <div className="bg-white border border-border rounded-2xl p-6 shadow-sm">
            <div className="flex gap-4 mb-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-zinc-100 rounded-xl flex-1 animate-pulse" />
              ))}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px]">
                <tbody>
                  {[1, 2, 3, 4].map((i) => (
                    <SkeletonRow key={i} cols={5} />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : !lotteryData ? (
          <div className="bg-white border border-border rounded-2xl p-12 shadow-sm text-center text-[#6D6D6D]">
            No lottery data available.
          </div>
        ) : (
          <>
            {/* Summary stat cards */}
            <div className="flex flex-wrap gap-4">
              <StatCard
                icon={<MdConfirmationNumber className="w-5 h-5 text-violet-600" />}
                label="Tickets Sold"
                value={lotteryData.total_tickets_sold ?? 0}
                accent="bg-violet-50"
              />
              <StatCard
                icon={<MdAttachMoney className="w-5 h-5 text-emerald-600" />}
                label="Total Revenue"
                value={`$${lotteryData.total_revenue ?? "0.00"}`}
                accent="bg-emerald-50"
              />
              <StatCard
                icon={<MdLocalActivity className="w-5 h-5 text-amber-500" />}
                label="Ticket Price"
                value={`$${lotteryData.ticket_price ?? "0.00"}`}
                accent="bg-amber-50"
              />
              <StatCard
                icon={<MdPeople className="w-5 h-5 text-sky-500" />}
                label="Purchasers"
                value={lotteryData.purchasers_summary?.length ?? 0}
                accent="bg-sky-50"
              />
            </div>

            {/* ── Purchasers Summary table ── */}
            <div className="bg-white border border-border rounded-2xl shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-border flex items-center gap-2">
                <MdPeople className="w-5 h-5 text-[#0da34c]" />
                <h4 className="font-bold text-slate-800 text-[15px]">Purchasers Summary</h4>
                <span className="ml-auto text-xs text-[#6D6D6D] font-medium">
                  {filteredPurchasers.length} coach{filteredPurchasers.length !== 1 ? "es" : ""}
                </span>
              </div>
              <div className="overflow-x-auto">
                {filteredPurchasers.length === 0 ? (
                  <div className="py-10 text-center text-[#6D6D6D] text-sm">
                    No purchasers found.
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse min-w-[600px] font-sans">
                    <thead>
                      <tr className="bg-zinc-50 border-b border-border text-[12px] font-semibold text-[#6D6D6D] uppercase tracking-wide">
                        <th className="px-6 py-3">Coach</th>
                        <th className="px-6 py-3">Email</th>
                        <th className="px-6 py-3 text-center">Tickets</th>
                        <th className="px-6 py-3 text-right">Total Spent</th>
                        <th className="px-6 py-3 text-center">Winner</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border text-[13px]">
                      {filteredPurchasers.map((p) => (
                        <tr
                          key={p.coach_id}
                          className="hover:bg-zinc-50/60 transition-colors"
                        >
                          <td className="px-6 py-3.5">
                            <div className="flex items-center gap-2.5">
                              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white text-[11px] font-bold shrink-0">
                                {p.name?.[0]?.toUpperCase() ?? "?"}
                              </div>
                              <span className="font-semibold text-slate-800">{p.name}</span>
                            </div>
                          </td>
                          <td className="px-6 py-3.5 text-[#6D6D6D]">{p.email}</td>
                          <td className="px-6 py-3.5 text-center">
                            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-violet-50 text-violet-700 text-xs font-bold">
                              {p.ticket_count}
                            </span>
                          </td>
                          <td className="px-6 py-3.5 text-right font-bold text-slate-800">
                            ${p.total_spent}
                          </td>
                          <td className="px-6 py-3.5 text-center">
                            {p.is_winner ? (
                              <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-600 border border-amber-200 rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
                                <MdEmojiEvents className="w-3.5 h-3.5" />
                                Winner
                              </span>
                            ) : (
                              <span className="text-[#6D6D6D] text-[11px]">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            {/* ── Tickets table ── */}
            <div className="bg-white border border-border rounded-2xl shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-border flex items-center gap-2">
                <MdConfirmationNumber className="w-5 h-5 text-[#0da34c]" />
                <h4 className="font-bold text-slate-800 text-[15px]">All Tickets</h4>
                <span className="ml-auto text-xs text-[#6D6D6D] font-medium">
                  {filteredTickets.length} ticket{filteredTickets.length !== 1 ? "s" : ""}
                </span>
              </div>
              <div className="overflow-x-auto">
                {filteredTickets.length === 0 ? (
                  <div className="py-10 text-center text-[#6D6D6D] text-sm">
                    No tickets found.
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse min-w-[680px] font-sans">
                    <thead>
                      <tr className="bg-zinc-50 border-b border-border text-[12px] font-semibold text-[#6D6D6D] uppercase tracking-wide">
                        <th className="px-6 py-3">Ticket No.</th>
                        <th className="px-6 py-3">Coach</th>
                        <th className="px-6 py-3">Email</th>
                        <th className="px-6 py-3 text-right">Price</th>
                        <th className="px-6 py-3 text-center">Status</th>
                        <th className="px-6 py-3">Purchased</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border text-[13px]">
                      {filteredTickets.map((t) => (
                        <tr
                          key={t.ticket_id}
                          className="hover:bg-zinc-50/60 transition-colors"
                        >
                          <td className="px-6 py-3.5">
                            <span className="font-mono text-[12px] bg-zinc-100 text-slate-700 px-2 py-0.5 rounded-md">
                              {t.ticket_number}
                            </span>
                          </td>
                          <td className="px-6 py-3.5">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-sky-400 to-indigo-500 flex items-center justify-center text-white text-[10px] font-bold shrink-0">
                                {t.coach?.name?.[0]?.toUpperCase() ?? "?"}
                              </div>
                              <span className="font-semibold text-slate-800">
                                {t.coach?.name ?? "—"}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-3.5 text-[#6D6D6D]">
                            {t.coach?.email ?? "—"}
                          </td>
                          <td className="px-6 py-3.5 text-right font-bold text-slate-800">
                            ${t.purchase_price}
                          </td>
                          <td className="px-6 py-3.5 text-center">
                            {t.is_winner ? (
                              <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-600 border border-amber-200 rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
                                <MdEmojiEvents className="w-3.5 h-3.5" />
                                Winner
                              </span>
                            ) : (
                              <span className="inline-block bg-zinc-100 text-[#6D6D6D] rounded-full px-2.5 py-0.5 text-[11px] font-medium">
                                Active
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-3.5 text-[#6D6D6D] whitespace-nowrap text-[12px]">
                            {fmt(t.created_at)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </>
        )
      ) : (
        /* ════════════════════════════════════════════════════════════
           BIDDER SLOT VIEW (slots 1–4)
        ════════════════════════════════════════════════════════════ */
        <div className="bg-white border border-border rounded-2xl shadow-sm overflow-hidden">
          {/* Table header with bids count */}
          <div className="px-6 py-4 border-b border-border flex items-center gap-2">
            <MdPeople className="w-5 h-5 text-[#0da34c]" />
            <h4 className="font-bold text-slate-800 text-[15px]">
              {slotTitle || `Slot No. ${cleanSlotNum}`} — Bidders
            </h4>
            <span className="ml-auto text-xs text-[#6D6D6D] font-medium">
              {bidsCount} bid{bidsCount !== 1 ? "s" : ""}
            </span>
          </div>

          <div className="overflow-x-auto">
            {isLoading ? (
              <table className="w-full min-w-[740px]">
                <tbody>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <SkeletonRow key={i} cols={6} />
                  ))}
                </tbody>
              </table>
            ) : bidderList.length === 0 ? (
              <div className="py-14 text-center text-[#6D6D6D] font-medium">
                No bidders found for this slot.
              </div>
            ) : (
              <table className="w-full text-left border-collapse min-w-[740px] font-sans">
                <thead>
                  <tr className="bg-zinc-50 border-b border-border text-[12px] font-semibold text-[#6D6D6D] uppercase tracking-wide">
                    <th className="px-6 py-3">#</th>
                    <th className="px-6 py-3">Coach</th>
                    <th className="px-6 py-3">Email</th>
                    <th className="px-6 py-3">Rating</th>
                    <th className="px-6 py-3 text-center">Status</th>
                    <th className="px-6 py-3 text-right">Bid Amount</th>
                    <th className="px-6 py-3">Placed On</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-[13px]">
                  {bidderList.map((bid: BidderRecord, index: number) => {
                    /* Map real API fields: bid_id, amount, status, coach.* */
                    const coachName =
                      bid.coach?.full_name ||
                      bid.coach?.name ||
                      bid.coach_name ||
                      "Unknown Coach";
                    const avatar = bid.coach?.avatar || bid.avatar || "/default-avatar.svg";
                    const email = bid.coach?.email || "—";
                    const rating = bid.coach?.rating || bid.rating || "—";
                    const verified = bid.coach?.verified ?? false;
                    const bidAmount = bid.amount || bid.bid_amount || "0.00";
                    const status: string = (bid.status || "ACTIVE").toUpperCase();
                    const placedOn = bid.created_at ? fmt(bid.created_at) : "—";

                    const statusStyle: Record<string, string> = {
                      ACTIVE: "bg-emerald-50 text-emerald-700 border-emerald-200",
                      OUTBID: "bg-zinc-100 text-[#6D6D6D] border-zinc-200",
                      WON:    "bg-amber-50 text-amber-600 border-amber-200",
                      CANCELLED: "bg-red-50 text-red-500 border-red-200",
                    };
                    const statusCls =
                      statusStyle[status] ?? "bg-zinc-100 text-[#6D6D6D] border-zinc-200";

                    return (
                      <tr
                        key={bid.bid_id || bid.id || index}
                        className="hover:bg-zinc-50/60 transition-colors"
                      >
                        {/* Rank */}
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#0da34c]/10 text-[#0da34c] text-xs font-bold">
                            #{index + 1}
                          </span>
                        </td>

                        {/* Coach avatar + name + verified badge */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={avatar || "/default-avatar.svg"}
                              alt={coachName}
                              className="w-8 h-8 rounded-full object-cover border border-border shrink-0"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = "/default-avatar.svg";
                              }}
                            />
                            <div className="flex flex-col">
                              <span className="font-bold text-slate-800 leading-tight">{coachName}</span>
                              {verified && (
                                <span className="text-[10px] text-[#0da34c] font-semibold flex items-center gap-0.5 mt-0.5">
                                  ✓ Verified
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Email */}
                        <td className="px-6 py-4 text-[#6D6D6D] text-[12px]">{email}</td>

                        {/* Rating */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          {rating !== "—" ? (
                            <div className="flex items-center gap-1 text-[#6D6D6D] font-medium">
                              <MdStar className="w-4 h-4 text-amber-400" />
                              <span>{rating}</span>
                            </div>
                          ) : (
                            <span className="text-[#6D6D6D]">—</span>
                          )}
                        </td>

                        {/* Status badge */}
                        <td className="px-6 py-4 text-center">
                          <span
                            className={`inline-block border rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusCls}`}
                          >
                            {status}
                          </span>
                        </td>

                        {/* Bid amount */}
                        <td className="px-6 py-4 text-right font-bold text-slate-800">
                          ${bidAmount}
                        </td>

                        {/* Date placed */}
                        <td className="px-6 py-4 text-[#6D6D6D] whitespace-nowrap text-[12px]">
                          {placedOn}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
