"use client";

import * as React from "react";
import { MdSearch, MdClose, MdMoreVert } from "react-icons/md";

export interface PaymentApiItem {
  id: string;
  user?: {
    id?: string;
    email?: string;
    full_name?: string | null;
    avatar?: string | null;
  } | null;
  coach?: {
    id?: string;
    user_id?: string;
    name?: string;
    email?: string;
    avatar?: string | null;
    rating?: string;
    verified?: boolean;
  } | null;
  booking?: {
    id?: string;
    service_title?: string;
    duration?: number;
    status?: string;
    start_time?: string;
    end_time?: string;
  } | null;
  amount: string;
  commission_rate?: string;
  platform_fee?: string;
  net_amount?: string;
  currency?: string;
  payment_method?: string;
  transaction_id?: string;
  status: string;
  paid_at?: string;
  created_at?: string;
}

interface PaymentsTableProps {
  data: any;
  isLoading?: boolean;
  onRefundPayment?: (id: string) => void;
  onPaymentAction?: (id: string, action: string) => void;
  subTab?: string;
  onSubTabChange?: (tab: string) => void;
  searchQuery?: string;
  onSearchChange?: (search: string) => void;
}

export default function PaymentsTable({
  data,
  isLoading,
  onRefundPayment,
  onPaymentAction,
  subTab: externalSubTab,
  onSubTabChange,
  searchQuery: externalSearchQuery,
  onSearchChange
}: PaymentsTableProps) {
  const [internalSearchQuery, setInternalSearchQuery] = React.useState("");
  const [internalSubTab, setInternalSubTab] = React.useState<string>("All Transactions");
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

  // Safely extract the payment array from API response
  const paymentList: PaymentApiItem[] = React.useMemo(() => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (Array.isArray(data.results)) return data.results;
    if (Array.isArray(data.data)) return data.data;
    if (Array.isArray(data.items)) return data.items;
    return [];
  }, [data]);
  console.log("paymentList", paymentList)
  // Filter payments by search query and subTab
  const filteredPayments = React.useMemo(() => {
    return paymentList.filter((p) => {
      const userName = p.user?.full_name || p.user?.email || "";
      const coachName = p.coach?.name || p.coach?.email || "";
      const txnId = p.transaction_id || p.id || "";
      const serviceTitle = p.booking?.service_title || "";

      const q = searchQuery.toLowerCase();
      const matchesSearch =
        userName.toLowerCase().includes(q) ||
        coachName.toLowerCase().includes(q) ||
        txnId.toLowerCase().includes(q) ||
        serviceTitle.toLowerCase().includes(q);

      if (!matchesSearch) return false;

      const s = (p.status || "").toUpperCase();
      if (subTab === "Succeeded" || subTab === "SUCCEEDED") return s === "SUCCEEDED" || s === "COMPLETED";
      if (subTab === "Pending" || subTab === "PENDING") return s === "PENDING";
      if (subTab === "Failed" || subTab === "FAILED") return s === "FAILED" || s === "CANCELLED" || s === "REFUNDED";

      return true;
    });
  }, [paymentList, searchQuery, subTab]);

  const renderStatusBadge = (status: string) => {
    const s = (status || "").toUpperCase();
    if (s === "SUCCEEDED" || s === "COMPLETED") {
      return (
        <span className="inline-flex px-2.5 py-0.5 rounded-md text-xs font-semibold bg-emerald-50 text-[#0da34c] border border-emerald-100">
          Succeeded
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
    if (s === "FAILED") {
      return (
        <span className="inline-flex px-2.5 py-0.5 rounded-md text-xs font-semibold bg-red-50 text-red-500 border border-red-100">
          Failed
        </span>
      );
    }
    if (s === "REFUNDED") {
      return (
        <span className="inline-flex px-2.5 py-0.5 rounded-md text-xs font-semibold bg-purple-50 text-purple-600 border border-purple-100">
          Refunded
        </span>
      );
    }
    if (s === "CANCELED" || s === "CANCELLED") {
      return (
        <span className="inline-flex px-2.5 py-0.5 rounded-md text-xs font-semibold bg-rose-50 text-rose-500 border border-rose-100">
          Canceled
        </span>
      );
    }
    if (s === "CANCELED_BY_STRIPE" || s === "CANCELLED_BY_STRIPE") {
      return (
        <span className="inline-flex px-2.5 py-0.5 rounded-md text-xs font-semibold bg-orange-50 text-orange-600 border border-orange-100">
          Canceled By Stripe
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
      <h3 className="text-lg font-bold text-slate-800 mb-4">Payment Transactions Ledger</h3>

      {/* Search Input */}
      <div className="relative flex-1 min-w-[200px] mb-5">
        <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
          <MdSearch className="w-5 h-5 text-[#0da34c]" />
        </span>
        <input
          type="text"
          placeholder="Search by client email/name, coach email/name, transaction ID, or booking service title..."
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
        {(["All Transactions", "Succeeded", "Pending", "Failed"] as const).map((tab) => (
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
      <div className="overflow-x-auto -mx-6 border-t border-border min-h-[380px] pb-36">
        {isLoading ? (
          <div className="py-12 text-center text-[#6D6D6D] font-medium animate-pulse">Loading payments data...</div>
        ) : filteredPayments.length === 0 ? (
          <div className="py-12 text-center text-[#6D6D6D] font-medium">No payment records found.</div>
        ) : (
          <table className="w-full text-left border-collapse min-w-[850px]">
            <thead>
              <tr className="bg-zinc-50 border-b border-border text-[13px] font-semibold text-[#6D6D6D] tracking-wide">
                <th className="px-6 py-4">Transaction ID</th>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Coach</th>
                <th className="px-6 py-4">Service</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Platform Fee</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-[14px]">
              {filteredPayments.map((p, index) => {
                const userName = p.user?.full_name || "Unknown User";
                const userEmail = p.user?.email || "Unknown email";
                const coachName = p.coach?.name || "—";
                const coachEmail = p.coach?.email || "Unknown email";
                const displayTxnId = p.transaction_id || p.id;
                const formattedAmount = `${p.currency === "USD" || !p.currency ? "$" : ""}${p.amount}`;
                const formattedPlatformFee = `${p.currency === "USD" || !p.currency ? "$" : ""}${p.platform_fee || "0.00"}`;
                const totalRows = filteredPayments.length;
                const openUpwards = totalRows >= 4 && index >= totalRows - 2;

                return (
                  <tr key={p.id} className="hover:bg-zinc-50/50 transition-colors">
                    <td className="px-6 py-4 text-slate-800 font-medium max-w-[160px] truncate" title={displayTxnId}>
                      {displayTxnId}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">

                        <span className="font-bold text-slate-800 truncate" title={userName}>{userName}</span>
                        <span className="font-bold text-slate-800 truncate" title={userEmail}>{userEmail}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">

                        <span className="font-bold text-slate-800 truncate" title={coachName}>{coachName}</span>
                        <span className="font-bold text-slate-800 truncate" title={coachEmail}>{coachEmail}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-[#6D6D6D]">{p.booking?.service_title || p.payment_method || "N/A"}</td>
                    <td className="px-6 py-4 font-bold text-slate-800">{formattedAmount}</td>
                    <td className="px-6 py-4 text-[#6D6D6D]">{formattedPlatformFee}</td>
                    <td className="px-6 py-4 text-[#6D6D6D]">{formatDate(p.paid_at || p.created_at)}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{renderStatusBadge(p.status)}</td>
                    <td className="px-6 py-4 text-center relative whitespace-nowrap">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMenuId(activeMenuId === p.id ? null : p.id);
                        }}
                        className="p-1.5 hover:bg-zinc-100 rounded-full transition-colors inline-block focus:outline-none cursor-pointer"
                      >
                        <MdMoreVert className="w-5 h-5 text-slate-500" />
                      </button>
                      {activeMenuId === p.id && (
                        <div
                          className={`absolute right-6 z-50 w-44 bg-white border border-border rounded-xl shadow-xl p-2 text-left flex flex-col font-sans ${openUpwards ? "bottom-full mb-2" : "top-8 mt-1"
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
                                if (onPaymentAction) onPaymentAction(p.id, "SUCCEEDED");
                                setActiveMenuId(null);
                              }}
                              className="w-full px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-[#e8f5e9] hover:text-[#0da34c] rounded-lg transition-all text-left cursor-pointer"
                            >
                              Succeeded
                            </button>
                            <button
                              onClick={() => {
                                if (onPaymentAction) onPaymentAction(p.id, "PENDING");
                                setActiveMenuId(null);
                              }}
                              className="w-full px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-[#e8f5e9] hover:text-[#0da34c] rounded-lg transition-all text-left cursor-pointer"
                            >
                              Pending
                            </button>
                            <button
                              onClick={() => {
                                if (onPaymentAction) onPaymentAction(p.id, "FAILED");
                                setActiveMenuId(null);
                              }}
                              className="w-full px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-[#e8f5e9] hover:text-[#0da34c] rounded-lg transition-all text-left cursor-pointer"
                            >
                              Failed
                            </button>
                            <button
                              onClick={() => {
                                if (onPaymentAction) onPaymentAction(p.id, "REFUNDED");
                                setActiveMenuId(null);
                              }}
                              className="w-full px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-[#e8f5e9] hover:text-[#0da34c] rounded-lg transition-all text-left cursor-pointer"
                            >
                              Refunded
                            </button>
                            <button
                              onClick={() => {
                                if (onPaymentAction) onPaymentAction(p.id, "CANCELED");
                                setActiveMenuId(null);
                              }}
                              className="w-full px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-[#e8f5e9] hover:text-[#0da34c] rounded-lg transition-all text-left cursor-pointer"
                            >
                              Canceled
                            </button>
                            <button
                              onClick={() => {
                                if (onPaymentAction) onPaymentAction(p.id, "CANCELED_BY_STRIPE");
                                if (onRefundPayment) onRefundPayment(p.id);
                                setActiveMenuId(null);
                              }}
                              className="w-full px-3 py-1.5 text-xs font-semibold text-red-500 hover:bg-red-50 hover:text-red-600 rounded-lg transition-all text-left cursor-pointer border-t border-zinc-100 mt-1 pt-1.5"
                            >
                              Cancel by Stripe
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
