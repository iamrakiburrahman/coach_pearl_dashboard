"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  MdSearch,
  MdClose,
  MdOutlineRemoveRedEye,
  MdFilterList,
  MdCheckCircle,
  MdHourglassEmpty,
  MdCalendarToday,
  MdConfirmationNumber,
  MdAdd,
  MdRefresh,
} from "react-icons/md";
import {
  fetchBiddingSessions,
  BiddingSessionItem,
} from "@/services/bidding.service";
import { Button } from "@/components/ui/button";

interface BiddingSessionsTableProps {
  onCreateNew?: () => void;
}

const STATUS_FILTERS = [
  { label: "All Sessions", value: "" },
  { label: "Active", value: "ACTIVE" },
  { label: "Closed", value: "CLOSED" },
  { label: "Draft", value: "DRAFT" },
  { label: "Cancelled", value: "CANCELLED" },
];

const ORDERING_OPTIONS = [
  { label: "Newest First", value: "-created_at" },
  { label: "Oldest First", value: "created_at" },
  { label: "Bidding Start Date (Desc)", value: "-bidding_start_date" },
  { label: "Bidding Start Date (Asc)", value: "bidding_start_date" },
  { label: "Status", value: "status" },
];

function formatDate(dateStr?: string | null) {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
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
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-[#0da34c] border border-emerald-200">
          <span className="w-1.5 h-1.5 rounded-full bg-[#0da34c] animate-pulse" />
          ACTIVE
        </span>
      );
    case "CLOSED":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
          CLOSED
        </span>
      );
    case "DRAFT":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          DRAFT
        </span>
      );
    case "CANCELLED":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
          CANCELLED
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-zinc-100 text-slate-600">
          {status}
        </span>
      );
  }
}

export default function BiddingSessionsTable({ onCreateNew }: BiddingSessionsTableProps) {
  const router = useRouter();
  const [search, setSearch] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  const [status, setStatus] = React.useState("");
  const [ordering, setOrdering] = React.useState("-created_at");
  const [page, setPage] = React.useState(1);
  const pageSize = 10;

  // Debounce search input
  React.useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(handler);
  }, [search]);

  // Fetch bidding sessions from GET /api/v1/dashboard/bidding/
  const {
    data: sessionsResponse,
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ["biddingSessions", status, debouncedSearch, ordering, page, pageSize],
    queryFn: () =>
      fetchBiddingSessions({
        status: status || undefined,
        search: debouncedSearch.trim() || undefined,
        ordering,
        page,
        page_size: pageSize,
      }),
  });

  const payload = sessionsResponse?.data?.data || sessionsResponse?.data;
  const sessions: BiddingSessionItem[] = Array.isArray(payload?.results)
    ? payload.results
    : Array.isArray(payload)
    ? payload
    : [];

  const totalCount = payload?.count ?? sessions.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  return (
    <div className="bg-white border border-border rounded-2xl shadow-sm flex flex-col font-sans overflow-hidden">
      {/* Header Bar */}
      <div className="p-6 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <span>Bidding Sessions History</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-primary/10 text-primary font-semibold">
              {totalCount} total
            </span>
          </h3>
          <p className="text-xs text-[#6D6D6D] mt-0.5">
            Overview of all previous and active 5-slot competitive & lottery bidding sessions
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="h-9 px-3 gap-1.5 text-xs text-slate-700 hover:bg-zinc-50 border-border"
            title="Refresh sessions list"
          >
            <MdRefresh className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
          {onCreateNew && (
            <Button
              variant="default"
              size="sm"
              onClick={onCreateNew}
              className="h-9 px-3.5 gap-1.5 text-xs font-bold"
            >
              <MdAdd className="w-4 h-4" />
              <span>Create Session</span>
            </Button>
          )}
        </div>
      </div>

      {/* Filter and Search Controls */}
      <div className="p-5 bg-card/20 border-b border-border space-y-4">
        {/* Status Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {STATUS_FILTERS.map((f) => {
            const isActive = status === f.value;
            return (
              <button
                key={f.value}
                onClick={() => {
                  setStatus(f.value);
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#0da34c] text-white shadow-sm"
                    : "bg-white text-slate-600 border border-border hover:bg-zinc-50 hover:text-slate-900"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {/* Search & Ordering Row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-md">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <MdSearch className="w-5 h-5 text-[#0da34c]" />
            </span>
            <input
              type="text"
              placeholder="Search by session title or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-border rounded-xl pl-10 pr-9 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all h-9 font-sans"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <MdClose className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <span className="text-xs text-[#6D6D6D] font-medium flex items-center gap-1 shrink-0">
              <MdFilterList className="w-4 h-4 text-primary" />
              <span>Sort:</span>
            </span>
            <select
              value={ordering}
              onChange={(e) => {
                setOrdering(e.target.value);
                setPage(1);
              }}
              className="bg-white border border-border rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary h-9 font-sans cursor-pointer"
            >
              {ORDERING_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[950px] font-sans">
          <thead>
            <tr className="bg-zinc-50 border-b border-border text-[12px] font-bold text-[#6D6D6D] uppercase tracking-wider">
              <th className="px-6 py-3.5">Session Details</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5">Bidding Duration</th>
              <th className="px-5 py-3.5">Featured Window</th>
              <th className="px-5 py-3.5">Slots Pricing</th>
              <th className="px-5 py-3.5 text-center">Participation</th>
              <th className="px-6 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-[13px]">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td className="px-6 py-4">
                    <div className="h-4 bg-zinc-100 rounded w-48 mb-1.5" />
                    <div className="h-3 bg-zinc-100 rounded w-28" />
                  </td>
                  <td className="px-5 py-4">
                    <div className="h-6 bg-zinc-100 rounded-full w-20" />
                  </td>
                  <td className="px-5 py-4">
                    <div className="h-3.5 bg-zinc-100 rounded w-32" />
                  </td>
                  <td className="px-5 py-4">
                    <div className="h-3.5 bg-zinc-100 rounded w-32" />
                  </td>
                  <td className="px-5 py-4">
                    <div className="h-3.5 bg-zinc-100 rounded w-24" />
                  </td>
                  <td className="px-5 py-4">
                    <div className="h-3.5 bg-zinc-100 rounded w-16 mx-auto" />
                  </td>
                  <td className="px-6 py-4">
                    <div className="h-8 bg-zinc-100 rounded-lg w-24 ml-auto" />
                  </td>
                </tr>
              ))
            ) : sessions.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-16 text-center text-[#6D6D6D]">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="p-3 rounded-full bg-zinc-100 text-slate-400">
                      <MdSearch className="w-6 h-6" />
                    </div>
                    <p className="font-semibold text-slate-700 text-sm">No bidding sessions found</p>
                    <p className="text-xs max-w-sm text-[#6D6D6D]">
                      {debouncedSearch || status
                        ? "Try clearing your search or status filters to view more sessions."
                        : "No bidding sessions have been created yet."}
                    </p>
                    {(debouncedSearch || status) && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSearch("");
                          setStatus("");
                          setPage(1);
                        }}
                        className="mt-2 text-xs border-border"
                      >
                        Reset Filters
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              sessions.map((session) => {
                const isFinalized = Boolean(session.is_finalized);

                return (
                  <tr
                    key={session.id}
                    onClick={() => router.push(`/dashboard/bidding/${session.id}`)}
                    className="hover:bg-zinc-50/70 transition-colors cursor-pointer group"
                  >
                    {/* Session Title & ID */}
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-800 text-[13px] group-hover:text-[#0da34c] transition-colors">
                            {session.title || "Untitled Bidding Session"}
                          </span>
                          {session.auto_generated && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-[#0da34c] border border-emerald-200">
                              Auto
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1 text-[11px] text-[#6D6D6D]">
                          <span className="font-mono text-slate-500">
                            {session.id.slice(0, 8)}...
                          </span>
                          {session.created_by_email && (
                            <>
                              <span>•</span>
                              <span className="truncate max-w-[150px]">{session.created_by_email}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Status & Finalized Badge */}
                    <td className="px-5 py-4 whitespace-nowrap">
                      <div className="flex flex-col gap-1 items-start">
                        <StatusBadge status={session.status} />
                        {isFinalized ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                            <MdCheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                            Finalized
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                            <MdHourglassEmpty className="w-3 h-3 text-slate-400" />
                            Unfinalized
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Bidding Duration */}
                    <td className="px-5 py-4 whitespace-nowrap text-xs text-slate-700">
                      <div className="flex items-center gap-1.5 font-medium">
                        <MdCalendarToday className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span>
                          {formatDate(session.bidding_start_date)} – {formatDate(session.bidding_end_date)}
                        </span>
                      </div>
                    </td>

                    {/* Featured Duration */}
                    <td className="px-5 py-4 whitespace-nowrap text-xs text-slate-700">
                      <div className="flex items-center gap-1.5 font-medium">
                        <MdCalendarToday className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                        <span>
                          {formatDate(session.featured_start_date)} – {formatDate(session.featured_end_date)}
                        </span>
                      </div>
                    </td>

                    {/* Slots Pricing */}
                    <td className="px-5 py-4 whitespace-nowrap text-xs">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-semibold text-slate-800">
                          Slots 1-4:{" "}
                          <span className="text-[#0da34c]">
                            ${session.slot_1_min_price || 0} / ${session.slot_2_min_price || 0} / ${session.slot_3_min_price || 0} / ${session.slot_4_min_price || 0}
                          </span>
                        </span>
                        <span className="text-[11px] text-purple-700 font-medium">
                          Lottery Slot: ${session.ticket_price || 0}
                        </span>
                      </div>
                    </td>

                    {/* Total Activity */}
                    <td className="px-5 py-4 whitespace-nowrap text-center text-xs">
                      <div className="inline-flex flex-col items-center">
                        <span className="font-bold text-slate-800">
                          {session.total_bids_count ?? 0} bids
                        </span>
                        <span className="text-[11px] text-[#6D6D6D]">
                          {session.total_tickets_sold ?? 0} tickets
                        </span>
                      </div>
                    </td>

                    {/* Action Button */}
                    <td className="px-6 py-4 whitespace-nowrap text-right" onClick={(e) => e.stopPropagation()}>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => router.push(`/dashboard/bidding/${session.id}`)}
                        className="h-8 px-3 text-xs font-bold text-[#0da34c] hover:bg-emerald-50 hover:text-[#0da34c] border-emerald-200 gap-1.5"
                      >
                        <MdOutlineRemoveRedEye className="w-4 h-4" />
                        <span>View Details</span>
                      </Button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {totalCount > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-border text-xs text-[#6D6D6D] bg-zinc-50/50">
          <div>
            Showing {(page - 1) * pageSize + 1} to{" "}
            {Math.min(page * pageSize, totalCount)} of {totalCount} sessions
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1 || isLoading || isFetching}
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
              className="text-xs h-8 px-3 border-border text-foreground hover:bg-white cursor-pointer"
            >
              Previous
            </Button>
            <span className="px-2 font-bold text-slate-800">
              Page {page} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages || isLoading || isFetching}
              onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
              className="text-xs h-8 px-3 border-border text-foreground hover:bg-white cursor-pointer"
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
