"use client";

import * as React from "react";
import { MdSearch, MdClose, MdMoreVert } from "react-icons/md";

export interface PayoutApiItem {
  id: string;
  coach?: {
    id?: string;
    name?: string;
    email?: string;
    avatar?: string | null;
  } | null;
  withdrawal_amount?: string;
  amount?: string;
  current_balance?: string;
  request_date?: string;
  date?: string;
  created_at?: string;
  note?: string;
  status: string;
}

interface PayoutsTableProps {
  data?: any;
  isLoading?: boolean;
  payouts?: any[];
  onUpdatePayoutStatus?: (id: string, status: "Completed" | "Rejected") => void;
  subTab?: string;
  onSubTabChange?: (tab: string) => void;
  searchQuery?: string;
  onSearchChange?: (search: string) => void;
}

export default function PayoutsTable({
  data,
  isLoading,
  payouts: fallbackPayouts,
  onUpdatePayoutStatus,
  subTab: externalSubTab,
  onSubTabChange,
  searchQuery: externalSearchQuery,
  onSearchChange
}: PayoutsTableProps) {
  const [internalSearchQuery, setInternalSearchQuery] = React.useState("");
  const [internalSubTab, setInternalSubTab] = React.useState<string>("All Payouts");
  const [activeMenuId, setActiveMenuId] = React.useState<string | null>(null);

  const searchQuery = externalSearchQuery ?? internalSearchQuery;
  const handleSearchChange = (val: string) => {
    if (onSearchChange) onSearchChange(val);
    setInternalSearchQuery(val);
  };

  const subTab = externalSubTab ?? internalSubTab;
  const setSubTab = (tab: string) => {
    if (onSubTabChange) onSubTabChange(tab);
    setInternalSubTab(tab);
  };

  // Close context menu on outside click
  React.useEffect(() => {
    const handleOutsideClick = () => setActiveMenuId(null);
    window.addEventListener("click", handleOutsideClick);
    return () => window.removeEventListener("click", handleOutsideClick);
  }, []);

  // Safely extract payout list from API data or fallback
  const payoutList: PayoutApiItem[] = React.useMemo(() => {
    if (data) {
      if (Array.isArray(data)) return data;
      if (Array.isArray(data.results)) return data.results;
      if (Array.isArray(data.data)) return data.data;
      if (Array.isArray(data.items)) return data.items;
    }
    if (Array.isArray(fallbackPayouts)) return fallbackPayouts;
    return [];
  }, [data, fallbackPayouts]);
  console.log(payoutList, "payout lists")
  const filteredPayouts = React.useMemo(() => {
    return payoutList.filter((po: any) => {
      const coachName = po.coach?.name || po.coach?.email || po.coach || "";
      const payoutId = po.id || "";

      const q = searchQuery.toLowerCase();
      const matchesSearch =
        coachName.toLowerCase().includes(q) || payoutId.toLowerCase().includes(q);

      if (!matchesSearch) return false;

      const s = (po.status || "").toUpperCase();
      if (subTab === "Pending" || subTab === "PENDING") return s === "PENDING";
      if (subTab === "Approved" || subTab === "APPROVED") return s === "APPROVED" || s === "COMPLETED" || s === "SUCCEEDED";
      if (subTab === "Rejected" || subTab === "REJECTED") return s === "REJECTED";
      if (subTab === "Failed" || subTab === "FAILED") return s === "FAILED" || s === "CANCEL" || s === "CANCELLED";

      return true;
    });
  }, [payoutList, searchQuery, subTab]);

  const renderStatusBadge = (status: string) => {
    const s = (status || "").toUpperCase();
    if (s === "APPROVED" || s === "COMPLETED" || s === "SUCCEEDED") {
      return (
        <span className="inline-flex px-2.5 py-0.5 rounded-md text-xs font-semibold bg-emerald-50 text-[#0da34c] border border-emerald-100">
          Approved
        </span>
      );
    }
    if (s === "PENDING") {
      return (
        <span className="inline-flex px-2.5 py-0.5 rounded-md text-xs font-semibold bg-amber-50 text-amber-600 border border-amber-100">
          Pending
        </span>
      );
    }
    if (s === "REJECTED") {
      return (
        <span className="inline-flex px-2.5 py-0.5 rounded-md text-xs font-semibold bg-red-50 text-red-500 border border-red-100">
          Rejected
        </span>
      );
    }
    if (s === "FAILED" || s === "CANCEL" || s === "CANCELLED") {
      return (
        <span className="inline-flex px-2.5 py-0.5 rounded-md text-xs font-semibold bg-red-50 text-red-500 border border-red-100">
          Failed
        </span>
      );
    }
    return (
      <span className="inline-flex px-2.5 py-0.5 rounded-md text-xs font-semibold bg-zinc-100 text-zinc-500 border border-zinc-200">
        {status || "Unknown"}
      </span>
    );
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "—";
    try {
      const d = new Date(dateStr);
      return isNaN(d.getTime()) ? dateStr : d.toLocaleDateString("en-GB");
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="bg-white border border-border rounded-2xl shadow-sm overflow-hidden flex flex-col p-6 font-sans">
      <h3 className="text-lg font-bold text-slate-800 mb-4">Coach Payout Requests</h3>

      {/* Search Input */}
      <div className="relative flex-1 min-w-[200px] mb-5">
        <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
          <MdSearch className="w-5 h-5 text-[#0da34c]" />
        </span>
        <input
          type="text"
          placeholder="Search by coach name or payout ID..."
          value={searchQuery}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="w-full bg-[#f8faf8] border border-border rounded-xl pl-10 pr-4 py-2 text-[14px] text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all h-10"
        />
        {searchQuery && (
          <button
            onClick={() => handleSearchChange("")}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-foreground/50 hover:text-foreground cursor-pointer"
          >
            <MdClose className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Sub-tabs Row */}
      <div className="flex bg-[#f3f4f3] p-1 rounded-xl items-center gap-1 self-start mb-6 overflow-x-auto max-w-full">
        {(["All Payouts", "Pending", "Approved", "Rejected", "Failed"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setSubTab(tab)}
            className={`
              px-4 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer
              ${subTab === tab ? "bg-[#0da34c] text-white shadow-sm" : "text-[#6D6D6D] hover:text-[#333]"}
            `}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto -mx-6 border-t border-border min-h-[320px] pb-32">
        {isLoading ? (
          <div className="py-12 text-center text-[#6D6D6D] font-medium animate-pulse">Loading payouts data...</div>
        ) : filteredPayouts.length === 0 ? (
          <div className="py-12 text-center text-[#6D6D6D] font-medium">No payout requests found.</div>
        ) : (
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-zinc-50 border-b border-border text-[13px] font-semibold text-[#6D6D6D] tracking-wide">
                <th className="px-6 py-4">Payout ID</th>
                <th className="px-6 py-4">Coach</th>
                <th className="px-6 py-4">Withdrawal Amount</th>

                <th className="px-6 py-4">Request Date</th>
                <th className="px-6 py-4">Note</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-[14px]">
              {filteredPayouts.map((po: any, index: number) => {
                const coachName = po.coach?.name || "Unknown Coach";
                const coachEmail = po.coach?.email || "Unknown Email";
                const wAmount = po.amount || "$0.00";
                const note = po?.rejection_reason || "-"
                const rDate = formatDate(po.requested_at);
                const totalRows = filteredPayouts.length;
                const openUpwards = totalRows >= 4 && index >= totalRows - 2;

                return (
                  <tr key={po.id} className="hover:bg-zinc-50/50 transition-colors">
                    <td className="px-6 py-4 text-slate-800 font-medium max-w-[140px] truncate" title={po.id}>{po.id}</td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col items-start gap-1">
                        <span className="font-bold text-slate-800">{coachName}</span>
                        <span className="font-bold text-slate-800">{coachEmail}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-800">{wAmount}</td>

                    <td className="px-6 py-4 text-[#6D6D6D]">{rDate}</td>
                    <td className="px-6 py-4 text-[#6D6D6D] text-xs max-w-[180px] truncate" title={note || "-"}>
                      {note}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">{renderStatusBadge(po.status)}</td>
                    <td className="px-6 py-4 text-center relative whitespace-nowrap">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMenuId(activeMenuId === po.id ? null : po.id);
                        }}
                        className="p-1.5 hover:bg-zinc-100 rounded-full transition-colors inline-block focus:outline-none cursor-pointer"
                      >
                        <MdMoreVert className="w-5 h-5 text-slate-500" />
                      </button>
                      {activeMenuId === po.id && (
                        <div
                          className={`absolute right-6 z-50 w-36 bg-white border border-border rounded-xl shadow-xl p-2 text-left flex flex-col font-sans ${openUpwards ? "bottom-full mb-2" : "top-8 mt-1"
                            }`}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveMenuId(null);
                            }}
                            className="absolute top-2.5 right-2.5 text-zinc-400 hover:text-zinc-600 transition-colors cursor-pointer"
                          >
                            <MdClose className="w-3.5 h-3.5" />
                          </button>

                          <div className="pt-5 flex flex-col gap-0.5">
                            <button
                              onClick={() => {
                                if (onUpdatePayoutStatus) onUpdatePayoutStatus(po.id, "Completed");
                                setActiveMenuId(null);
                              }}
                              className="w-full px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-[#e8f5e9] hover:text-[#0da34c] rounded-lg transition-all text-left cursor-pointer"
                            >
                              Accept
                            </button>
                            <button
                              onClick={() => {
                                if (onUpdatePayoutStatus) onUpdatePayoutStatus(po.id, "Rejected");
                                setActiveMenuId(null);
                              }}
                              className="w-full px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-[#e8f5e9] hover:text-[#0da34c] rounded-lg transition-all text-left cursor-pointer"
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
