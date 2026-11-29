"use client";

import * as React from "react";
import { Discount, DiscountType } from "../types";
import { Button } from "@/components/ui/button";
import {
  MdSearch,
  MdClose,
  MdAdd,
  MdDiscount,
  MdContentCopy,
  MdCheck,
  MdMoreVert,
  MdVisibility,
  MdEdit,
  MdDelete,
  MdPlayCircleOutline,
} from "react-icons/md";
import { toast } from "sonner";

interface DiscountTableProps {
  discounts: Discount[];
  totalCount: number;
  page: number;
  pageSize: number;
  onPageChange: (newPage: number) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  statusFilter: "all" | "active" | "inactive";
  onStatusFilterChange: (status: "all" | "active" | "inactive") => void;
  typeFilter: "all" | DiscountType;
  onTypeFilterChange: (type: "all" | DiscountType) => void;
  isLoading: boolean;
  isFetching: boolean;
  onOpenCreate: () => void;
  onOpenEdit: (discount: Discount) => void;
  onOpenDetail: (discount: Discount) => void;
  onOpenDelete: (discount: Discount) => void;
  onOpenPreview: (discount?: Discount) => void;
  onToggleActive: (discount: Discount) => Promise<void>;
}

export default function DiscountTable({
  discounts,
  totalCount,
  page,
  pageSize,
  onPageChange,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  typeFilter,
  onTypeFilterChange,
  isLoading,
  isFetching,
  onOpenCreate,
  onOpenEdit,
  onOpenDetail,
  onOpenDelete,
  onOpenPreview,
  onToggleActive,
}: DiscountTableProps) {
  const [copiedCode, setCopiedCode] = React.useState<string | null>(null);
  const [activeMenuId, setActiveMenuId] = React.useState<string | null>(null);
  const [togglingId, setTogglingId] = React.useState<string | null>(null);

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  // Close context menu on outside click
  React.useEffect(() => {
    const handleOutside = () => setActiveMenuId(null);
    window.addEventListener("click", handleOutside);
    return () => window.removeEventListener("click", handleOutside);
  }, []);

  const handleCopyCode = (e: React.MouseEvent, code: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast.success(`Copied "${code}" to clipboard`);
    setTimeout(() => {
      setCopiedCode(null);
    }, 2000);
  };

  const handleToggle = async (e: React.MouseEvent, discount: Discount) => {
    e.stopPropagation();
    setTogglingId(discount.id);
    try {
      await onToggleActive(discount);
    } finally {
      setTogglingId(null);
    }
  };

  const formatDiscountValue = (discount: Discount) => {
    if (discount.discount_type === "FREE") {
      return {
        label: "100% FREE",
        badgeClass: "bg-emerald-50 text-[#0da34c] border border-emerald-200",
      };
    }
    if (discount.discount_type === "PERCENTAGE") {
      const val = parseFloat(discount.discount_value);
      return {
        label: `${isNaN(val) ? discount.discount_value : val}% OFF`,
        badgeClass: "bg-blue-50 text-blue-700 border border-blue-200",
      };
    }
    const val = parseFloat(discount.discount_value);
    return {
      label: `$${isNaN(val) ? discount.discount_value : val.toFixed(2)} OFF`,
      badgeClass: "bg-purple-50 text-purple-700 border border-purple-200",
    };
  };

  const formatValidity = (discount: Discount) => {
    if (!discount.start_date && !discount.end_date) {
      return { status: "Ongoing", text: "No expiration date", color: "text-[#6D6D6D]" };
    }
    const now = new Date();
    const start = discount.start_date ? new Date(discount.start_date) : null;
    const end = discount.end_date ? new Date(discount.end_date) : null;

    if (end && now > end) {
      return {
        status: "Expired",
        text: `Expired ${end.toLocaleDateString()}`,
        color: "text-red-500",
      };
    }
    if (start && now < start) {
      return {
        status: "Upcoming",
        text: `Starts ${start.toLocaleDateString()}`,
        color: "text-amber-600",
      };
    }
    return {
      status: "Active",
      text: end ? `Until ${end.toLocaleDateString()}` : "Active",
      color: "text-[#0da34c]",
    };
  };

  return (
    <div className="bg-white border border-border rounded-2xl shadow-sm overflow-hidden flex flex-col font-sans">
      {/* Top Header & Actions Bar */}
      <div className="p-6 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800 tracking-tight">
            Subscription Discounts & Promo Codes
          </h2>
          <p className="text-xs text-foreground font-medium mt-0.5">
            Manage promotional campaigns, partner coupons, and coach/user onboarding grants.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Check & Preview Discount Tester button */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenPreview()}
            className="text-xs font-bold flex items-center gap-1.5 h-9 rounded-xl border-border hover:border-primary text-slate-700"
          >
            <MdPlayCircleOutline className="w-4 h-4 text-primary" />
            <span>Test Promo Code</span>
          </Button>

          {/* Create Discount Button */}
          <Button
            size="sm"
            onClick={onOpenCreate}
            className="text-xs font-bold flex items-center gap-1.5 h-9 rounded-xl shadow-sm"
          >
            <MdAdd className="w-4 h-4" />
            <span>Create Discount</span>
          </Button>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="px-6 py-4 border-b border-border bg-[#fafbfa] flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <MdSearch className="w-5 h-5 text-foreground/50" />
          </span>
          <input
            type="text"
            placeholder="Search by promo code or discount name..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-white border border-border rounded-xl pl-10 pr-9 py-2 text-[14px] text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all placeholder:text-foreground/50"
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

        {/* Filter Badges & Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Status Tabs */}
          <div className="flex bg-[#f0f2f0] p-1 rounded-xl items-center gap-1">
            {(["all", "active", "inactive"] as const).map((tab) => {
              const isActive = statusFilter === tab;
              const labels = { all: "All", active: "Active", inactive: "Inactive" };
              return (
                <button
                  key={tab}
                  onClick={() => onStatusFilterChange(tab)}
                  className={`
                    px-3 py-1.5 text-xs font-bold rounded-lg transition-all capitalize cursor-pointer
                    ${isActive ? "bg-primary text-white shadow-sm" : "text-[#6D6D6D] hover:text-slate-900"}
                  `}
                >
                  {labels[tab]}
                </button>
              );
            })}
          </div>

          {/* Type Filter Select */}
          <select
            value={typeFilter}
            onChange={(e) => onTypeFilterChange(e.target.value as "all" | DiscountType)}
            className="bg-white border border-border rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer"
          >
            <option value="all">All Discount Types</option>
            <option value="PERCENTAGE">Percentage (%)</option>
            <option value="AMOUNT">Fixed Amount ($)</option>
            <option value="FREE">100% Free</option>
          </select>
        </div>
      </div>

      {/* Table Section */}
      <div
        className={`overflow-x-auto transition-opacity duration-200 ${
          isFetching && !isLoading ? "opacity-60 pointer-events-none" : "opacity-100"
        }`}
      >
        {isLoading ? (
          <div className="px-6 py-12 space-y-4 animate-pulse">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="flex items-center gap-4 py-3 border-b border-border last:border-b-0"
              >
                <div className="w-12 h-6 bg-zinc-100 rounded" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-zinc-100 rounded w-1/4" />
                  <div className="h-3 bg-zinc-100 rounded w-1/3" />
                </div>
                <div className="h-6 bg-zinc-100 rounded w-20" />
              </div>
            ))}
          </div>
        ) : discounts.length === 0 ? (
          <div className="text-center py-16 px-4">
            <div className="w-12 h-12 rounded-full bg-emerald-50 text-primary flex items-center justify-center mx-auto mb-3">
              <MdDiscount className="w-6 h-6" />
            </div>
            <p className="text-base font-bold text-slate-800">No discounts found</p>
            <p className="text-xs text-foreground mt-1 max-w-sm mx-auto">
              {searchQuery || statusFilter !== "all" || typeFilter !== "all"
                ? "No discounts matched your filter criteria. Try resetting search or filter filters."
                : "No subscription discounts have been configured yet. Create your first promo code or user grant."}
            </p>
            <Button
              size="sm"
              onClick={onOpenCreate}
              className="mt-4 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <MdAdd className="w-4 h-4" />
              <span>Create Discount</span>
            </Button>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 border-b border-border text-[12px] font-semibold text-[#6D6D6D] uppercase tracking-wider">
                <th className="px-6 py-4">Promo Code & Name</th>
                <th className="px-6 py-4">Type & Benefit</th>
                <th className="px-6 py-4">Applicable Plans</th>
                <th className="px-6 py-4">Target Audience</th>
                <th className="px-6 py-4">Validity</th>
                <th className="px-6 py-4">Redemptions</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-[13px]">
              {discounts.map((discount) => {
                const { label: benefitLabel, badgeClass } = formatDiscountValue(discount);
                const validity = formatValidity(discount);

                return (
                  <tr
                    key={discount.id}
                    onClick={() => onOpenDetail(discount)}
                    className="hover:bg-zinc-50/60 cursor-pointer transition-colors"
                  >
                    {/* Code & Name */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold tracking-wider text-slate-900 bg-zinc-100 px-2.5 py-1 rounded-md border border-zinc-200 inline-flex items-center gap-1.5">
                            {discount.code}
                            <button
                              onClick={(e) => handleCopyCode(e, discount.code)}
                              className="text-foreground/60 hover:text-primary transition-colors cursor-pointer"
                              title="Copy code"
                            >
                              {copiedCode === discount.code ? (
                                <MdCheck className="w-3.5 h-3.5 text-[#0da34c]" />
                              ) : (
                                <MdContentCopy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </span>
                        </div>
                        <span className="font-bold text-slate-800 text-sm">
                          {discount.name}
                        </span>
                      </div>
                    </td>

                    {/* Benefit & Type */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col gap-1">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold w-fit ${badgeClass}`}
                        >
                          {benefitLabel}
                        </span>
                        <span className="text-[11px] text-[#6D6D6D] uppercase tracking-wider font-semibold">
                          {discount.discount_type}
                        </span>
                      </div>
                    </td>

                    {/* Applicable Plans */}
                    <td className="px-6 py-4 max-w-[200px]">
                      {discount.applicable_plans && discount.applicable_plans.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {discount.applicable_plans.slice(0, 2).map((plan) => {
                            const isCoach = (plan.type || "").toUpperCase() === "COACH";
                            return (
                              <span
                                key={plan.id}
                                className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md truncate max-w-[150px] border ${
                                  isCoach
                                    ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                                    : "bg-blue-50 text-blue-800 border-blue-200"
                                }`}
                              >
                                <span className="truncate">{plan.name}</span>
                                <span className="text-[9px] font-extrabold uppercase shrink-0">
                                  ({isCoach ? "Coach" : "User"})
                                </span>
                              </span>
                            );
                          })}
                          {discount.applicable_plans.length > 2 && (
                            <span className="inline-flex text-[11px] font-semibold px-1.5 py-0.5 bg-zinc-200/80 text-zinc-700 rounded-md">
                              +{discount.applicable_plans.length - 2} more
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-[#6D6D6D] italic">All Plans</span>
                      )}
                    </td>

                    {/* Target Audience / Assigned Users */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      {discount.assigned_users && discount.assigned_users.length > 0 ? (
                        <div className="flex flex-col">
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 w-fit">
                            {discount.assigned_users.length} Assigned Member
                            {discount.assigned_users.length > 1 ? "s" : ""}
                          </span>
                          <span className="text-[11px] text-foreground mt-0.5">
                            {discount.assigned_users[0]?.full_name ||
                              discount.assigned_users[0]?.email}
                            {discount.assigned_users.length > 1 && " ..."}
                          </span>
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200">
                          Public Promo
                        </span>
                      )}
                    </td>

                    {/* Validity Period */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className={`text-xs font-bold ${validity.color}`}>
                          {validity.status}
                        </span>
                        <span className="text-[11px] text-[#6D6D6D]">{validity.text}</span>
                      </div>
                    </td>

                    {/* Redemptions */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-slate-800">
                          {discount.used_count || 0}{" "}
                          <span className="text-[#6D6D6D] font-normal">
                            / {discount.max_uses ? discount.max_uses : "∞"} uses
                          </span>
                        </span>
                        <span className="text-[11px] text-[#6D6D6D]">
                          Limit: {discount.max_uses_per_user ?? 1}/user
                        </span>
                      </div>
                    </td>

                    {/* Inline Active Toggle Switch */}
                    <td
                      className="px-6 py-4 whitespace-nowrap text-center"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        role="switch"
                        aria-checked={discount.is_active}
                        disabled={togglingId === discount.id}
                        onClick={(e) => handleToggle(e, discount)}
                        className={`
                          relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1 disabled:opacity-50
                          ${discount.is_active ? "bg-primary" : "bg-zinc-300"}
                        `}
                      >
                        <span
                          className={`
                            pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out
                            ${discount.is_active ? "translate-x-4" : "translate-x-0"}
                          `}
                        />
                      </button>
                    </td>

                    {/* Actions Menu */}
                    <td
                      className="px-6 py-4 whitespace-nowrap text-right relative"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMenuId((prev) => (prev === discount.id ? null : discount.id));
                        }}
                        className="p-1.5 hover:bg-zinc-100 rounded-full transition-colors text-slate-500 hover:text-slate-800 cursor-pointer"
                        aria-label="Actions"
                      >
                        <MdMoreVert className="w-5 h-5" />
                      </button>

                      {activeMenuId === discount.id && (
                        <div
                          className="absolute right-6 top-10 mt-1 z-30 w-44 bg-white border border-border rounded-xl shadow-lg p-1.5 animate-in fade-in slide-in-from-top-1 duration-100 text-left flex flex-col"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            onClick={() => {
                              setActiveMenuId(null);
                              onOpenDetail(discount);
                            }}
                            className="flex items-center gap-2 w-full px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-[#f8faf8] hover:text-primary rounded-lg transition-colors cursor-pointer"
                          >
                            <MdVisibility className="w-4 h-4 text-slate-400" />
                            <span>View Details</span>
                          </button>

                          <button
                            onClick={() => {
                              setActiveMenuId(null);
                              onOpenPreview(discount);
                            }}
                            className="flex items-center gap-2 w-full px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-[#f8faf8] hover:text-primary rounded-lg transition-colors cursor-pointer"
                          >
                            <MdPlayCircleOutline className="w-4 h-4 text-slate-400" />
                            <span>Test Preview</span>
                          </button>

                          <button
                            onClick={() => {
                              setActiveMenuId(null);
                              onOpenEdit(discount);
                            }}
                            className="flex items-center gap-2 w-full px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-[#f8faf8] hover:text-primary rounded-lg transition-colors cursor-pointer"
                          >
                            <MdEdit className="w-4 h-4 text-slate-400" />
                            <span>Edit Discount</span>
                          </button>

                          <div className="h-px bg-border my-1" />

                          <button
                            onClick={() => {
                              setActiveMenuId(null);
                              onOpenDelete(discount);
                            }}
                            className="flex items-center gap-2 w-full px-3 py-2 text-xs font-semibold text-red-500 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors cursor-pointer"
                          >
                            <MdDelete className="w-4 h-4 text-red-400" />
                            <span>Delete</span>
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

        {/* Pagination Section */}
        {totalCount > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-border text-xs text-[#6D6D6D] bg-[#fafbfa]">
            <div>
              Showing {(page - 1) * pageSize + 1} to{" "}
              {Math.min(page * pageSize, totalCount)} of {totalCount} discounts
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1 || isLoading}
                onClick={() => onPageChange(Math.max(page - 1, 1))}
                className="text-xs h-8 px-3 border-border hover:bg-white cursor-pointer"
              >
                Previous
              </Button>
              <span className="px-2 font-medium text-slate-700">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages || isLoading}
                onClick={() => onPageChange(Math.min(page + 1, totalPages))}
                className="text-xs h-8 px-3 border-border hover:bg-white cursor-pointer"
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
