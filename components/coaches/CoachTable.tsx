"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { MdSearch, MdMoreVert, MdClose, MdStarBorder } from "react-icons/md";

export interface CoachApiItem {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  status: string;
  specialties?: string[];
  specialty?: string;
  sessions_count?: number;
  earnings?: string;
  rating?: string | number;
  total_reviews?: number;
}

interface CoachTableProps {
  coaches: any[];
  loading: boolean;
  isFetching?: boolean;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  statusFilter: string;
  onStatusFilterChange: (filter: string) => void;
  page?: number;
  pageSize?: number;
  totalCount?: number;
  totalPages?: number;
  onPageChange?: (page: number | ((prev: number) => number)) => void;
  onInitiateAction: (
    e: React.MouseEvent,
    coach: any,
    action: "approve" | "reject" | "block"
  ) => void;
}

export default function CoachTable({
  coaches = [],
  loading,
  isFetching,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  page = 1,
  pageSize = 10,
  totalCount = 0,
  totalPages = 1,
  onPageChange,
  onInitiateAction,
}: CoachTableProps) {
  const router = useRouter();
  const [activeMenuCoachId, setActiveMenuCoachId] = React.useState<string | null>(null);

  // Outside click handler to close dropdown menu
  React.useEffect(() => {
    const handleOutsideClick = () => {
      setActiveMenuCoachId(null);
    };
    window.addEventListener("click", handleOutsideClick);
    return () => window.removeEventListener("click", handleOutsideClick);
  }, []);

  const toggleActionsMenu = (e: React.MouseEvent, coachId: string) => {
    e.stopPropagation();
    setActiveMenuCoachId((prev) => (prev === coachId ? null : coachId));
  };

  const safeCoachesList = Array.isArray(coaches) ? coaches : [];

  return (
    <div className="bg-white border border-border rounded-2xl shadow-sm overflow-hidden flex flex-col font-sans">
      <div className="px-6 pt-6 pb-2">
        <h2 className="text-lg font-bold text-slate-800">All Coaches</h2>
      </div>

      {/* Table filters */}
      <div className="px-6 py-4 flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <MdSearch className="w-5 h-5 text-foreground/50" />
          </span>
          <input
            type="text"
            placeholder="Enter Name here"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-[#f8faf8] border border-border rounded-xl pl-10 pr-4 py-2.5 text-[14px] text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange("")}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-foreground/50 hover:text-foreground cursor-pointer"
            >
              <MdClose className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Sub-tabs */}
        <div className="flex bg-[#f3f4f3] p-1 rounded-xl items-center gap-1 self-start md:self-auto overflow-x-auto max-w-full">
          {["All Coaches", "Approved", "Pending", "Rejected"].map((tab) => {
            const isActive = statusFilter === tab;
            return (
              <button
                key={tab}
                onClick={() => onStatusFilterChange(tab)}
                className={`
                  px-4 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer
                  ${isActive ? "bg-[#0da34c] text-white shadow-sm" : "text-[#6D6D6D] hover:text-[#585858]"}
                `}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {/* Coach list table */}
      <div
        className={`overflow-x-auto transition-opacity duration-200 ${
          isFetching && !loading ? "opacity-60 pointer-events-none" : "opacity-100"
        }`}
      >
        {loading ? (
          <div className="px-6 py-12 space-y-4 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-4 py-3 border-b border-border last:border-b-0">
                <div className="w-10 h-10 bg-zinc-100 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-zinc-100 rounded w-1/4" />
                  <div className="h-3 bg-zinc-100 rounded w-1/3" />
                </div>
                <div className="h-6 bg-zinc-100 rounded w-16" />
              </div>
            ))}
          </div>
        ) : safeCoachesList.length === 0 ? (
          <div className="text-center py-16 text-[#6D6D6D]">
            <p className="text-base font-semibold">No coaches found</p>
            <p className="text-xs text-foreground/60 mt-1">Try adapting filters or your search term.</p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 border-b border-border text-[13px] font-semibold text-[#6D6D6D] tracking-wide">
                <th className="px-6 py-4">Coach</th>
                <th className="px-6 py-4">Specialty</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Sessions</th>
                <th className="px-6 py-4">Ratings</th>
                <th className="px-6 py-4">Earnings</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-[14px]">
              {safeCoachesList.map((coach) => {
                const avatarSrc = coach?.avatar || coach?.profile_picture || "/default-avatar.svg";
                const coachName = coach?.name || coach?.full_name || coach?.email || "";
                const coachStatus = coach?.status || "";
                const coachSessions = coach?.sessions_count ?? coach?.totalSessions ?? 0;
                const coachEarnings = coach?.earnings || coach?.totalEarnings || "$0";
                const coachRating =
                  coach?.rating && coach.rating !== "N/A"
                    ? coach.rating
                    : coach?.avgRating
                      ? coach.avgRating.toFixed(1)
                      : null;

                return (
                  <tr
                    key={coach.id}
                    onClick={() => router.push(`/dashboard/coaches/${coach.id}`)}
                    className="hover:bg-zinc-50/50 cursor-pointer transition-colors"
                  >
                    {/* Coach Name/Avatar */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="relative w-9 h-9 rounded-full overflow-hidden border border-border shrink-0 bg-zinc-100 flex items-center justify-center text-xs font-bold text-slate-600">
                          <Image
                            src={avatarSrc}
                            alt={coachName}
                            width={36}
                            height={36}
                            unoptimized
                            className="object-cover w-full h-full"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = "/default-avatar.svg";
                            }}
                          />
                        </div>
                        <span className="font-bold text-slate-800">{coachName}</span>
                      </div>
                    </td>

                    {/* Specialties */}
                    <td className="px-6 py-4">
                      {(() => {
                        const list: string[] = Array.isArray(coach?.specialties) && coach.specialties.length > 0
                          ? coach.specialties
                          : coach?.specialty
                            ? [coach.specialty]
                            : [];

                        if (list.length === 0) {
                          return <span className="text-[#6D6D6D]/60 text-xs font-medium">N/A</span>;
                        }

                        const firstSpecialty = list[0];
                        const extraCount = list.length - 1;

                        return (
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-[#f3f4f3] text-slate-700 border border-border/60 whitespace-nowrap">
                              {firstSpecialty}
                            </span>
                            {extraCount > 0 && (
                              <span
                                title={list.slice(1).join(", ")}
                                className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-[#0da34c] border border-emerald-100/80 cursor-help"
                              >
                                +{extraCount}
                              </span>
                            )}
                          </div>
                        );
                      })()}
                    </td>

                    {/* Status badge */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`
                          inline-flex px-2.5 py-0.5 rounded text-xs font-semibold uppercase tracking-wider
                          ${coachStatus === "Approved" || coachStatus === "APPROVED"
                            ? "bg-emerald-50 text-[#0da34c] border border-emerald-100"
                            : ""
                          }
                          ${coachStatus === "Pending" || coachStatus === "PENDING"
                            ? "bg-amber-50 text-amber-600 border border-amber-100"
                            : ""
                          }
                          ${coachStatus === "Rejected" || coachStatus === "REJECTED"
                            ? "bg-red-50 text-red-500 border border-red-100"
                            : ""
                          }
                        `}
                      >
                        {coachStatus}
                      </span>
                    </td>

                    {/* Sessions */}
                    <td className="px-6 py-4 font-medium text-slate-800">
                      {coachSessions}
                    </td>

                    {/* Ratings */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      {coachRating ? (
                        <span className="flex items-center gap-1 text-[#6D6D6D] font-medium">
                          <MdStarBorder className="w-4 h-4 text-amber-500 shrink-0 -mt-0.5" />
                          {coachRating}
                        </span>
                      ) : (
                        <span className="text-[#6D6D6D]/60 font-semibold text-xs">N/A</span>
                      )}
                    </td>

                    {/* Earnings */}
                    <td className="px-6 py-4 font-bold text-slate-800">
                      {coachEarnings}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-center relative whitespace-nowrap">
                      <button
                        onClick={(e) => toggleActionsMenu(e, coach.id)}
                        className="p-1.5 hover:bg-zinc-100 rounded-full transition-colors inline-block focus:outline-none cursor-pointer"
                        aria-label="Actions menu"
                      >
                        <MdMoreVert className="w-5 h-5 text-slate-500" />
                      </button>

                      {/* Floating actions dropdown */}
                      {activeMenuCoachId === coach.id && (
                        <div
                          className="absolute right-6 top-10 mt-1 z-30 w-44 bg-white border border-border rounded-xl shadow-lg p-1.5 animate-in fade-in slide-in-from-top-1 duration-100 text-left flex flex-col whitespace-normal"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {coachStatus !== "Approved" && coachStatus !== "APPROVED" && (
                            <button
                              onClick={(e) => {
                                setActiveMenuCoachId(null);
                                onInitiateAction(e, coach, "approve");
                              }}
                              className="w-full px-3.5 py-2 text-xs font-semibold text-[#6D6D6D] hover:bg-[#f8faf8] hover:text-[#0da34c] rounded-lg transition-colors text-left cursor-pointer"
                            >
                              Approve
                            </button>
                          )}
                          {coachStatus !== "Rejected" && coachStatus !== "REJECTED" && (
                            <button
                              onClick={(e) => {
                                setActiveMenuCoachId(null);
                                onInitiateAction(e, coach, "reject");
                              }}
                              className="w-full px-3.5 py-2 text-xs font-semibold text-[#6D6D6D] hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors text-left cursor-pointer"
                            >
                              Reject
                            </button>
                          )}
                          <button
                            onClick={() => {
                              setActiveMenuCoachId(null);
                              router.push(`/dashboard/coaches/${coach.id}`);
                            }}
                            className="w-full px-3.5 py-2 text-xs font-semibold text-[#6D6D6D] hover:bg-[#f8faf8] hover:text-[#0da34c] rounded-lg transition-colors text-left cursor-pointer"
                          >
                            View profile
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {/* Pagination Controls */}
        {totalCount > 0 && onPageChange && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-border text-xs text-[#6D6D6D]">
            <div>
              Showing {(page - 1) * pageSize + 1} to{" "}
              {Math.min(page * pageSize, totalCount)} of {totalCount} coaches
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1 || loading || isFetching}
                onClick={() => onPageChange((p) => Math.max(p - 1, 1))}
                className="text-xs h-8 px-3 border-border text-foreground hover:bg-zinc-50 cursor-pointer"
              >
                Previous
              </Button>
              <span className="px-2 font-medium text-slate-700">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages || loading || isFetching}
                onClick={() => onPageChange((p) => Math.min(p + 1, totalPages))}
                className="text-xs h-8 px-3 border-border text-foreground hover:bg-zinc-50 cursor-pointer"
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
