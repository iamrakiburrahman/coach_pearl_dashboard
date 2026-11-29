"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  MdNotifications,
  MdNotificationsNone,
  MdSearch,
  MdClose,
  MdDoneAll,
  MdDeleteOutline,
  MdCalendarMonth,
  MdSupervisedUserCircle,
  MdPerson,
  MdAccountBalanceWallet,
  MdFlag,
  MdInfoOutline,
  MdMarkEmailUnread,
  MdDrafts,
  MdOpenInNew,
  MdWarningAmber,
  MdPayment,
  MdFilterList,
} from "react-icons/md";
import StatCard from "@/components/ui/dashboardCard";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import {
  fetchDashboardNotifications,
  markNotificationAsRead,
  markNotificationsAsReadBulk,
  deleteNotification,
  bulkDeleteNotifications,
  ApiNotificationItem,
} from "@/services/notification.service";
import { mockApi } from "@/lib/mock-data";
import { toast } from "sonner";

// Human relative time helper
function formatRelativeTime(dateString?: string): string {
  if (!dateString) return "Recently";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return "Just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 172800) return "Yesterday";
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatFullDateTime(dateString?: string): string {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  return date.toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

// Target route routing helper
function getTargetRoute(type: string, targetId?: string | null): string {
  switch (type?.toUpperCase()) {
    case "COACH_APPLICATION":
      return targetId ? `/dashboard/coaches/${targetId}` : "/dashboard/coaches";
    case "PAYOUT_REQUEST":
      return "/dashboard/payout";
    case "REPORT":
      return "/dashboard/reports";
    case "PAYMENT":
      return "/dashboard/financial";
    case "USER":
      return targetId ? `/dashboard/users/${targetId}` : "/dashboard/users";
    case "SESSION":
      return "/dashboard";
    case "SYSTEM":
      return "/dashboard/settings";
    default:
      return "/dashboard/notifications";
  }
}

const NOTIFICATION_TYPES = [
  { label: "All Notification Types", value: "ALL" },
  { label: "Coach Applications", value: "COACH_APPLICATION" },
  { label: "Payout Requests", value: "PAYOUT_REQUEST" },
  { label: "Reports & Moderation", value: "REPORT" },
  { label: "Payments & Billing", value: "PAYMENT" },
  { label: "User Accounts", value: "USER" },
  { label: "Sessions", value: "SESSION" },
  { label: "System Announcements", value: "SYSTEM" },
];

export default function NotificationCenter() {
  const router = useRouter();
  const queryClient = useQueryClient();

  // Filter and pagination states
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<"all" | "unread" | "read">("all");
  const [typeFilter, setTypeFilter] = React.useState("ALL");
  const [dateFrom, setDateFrom] = React.useState("");
  const [dateTo, setDateTo] = React.useState("");
  const [showAdvancedFilters, setShowAdvancedFilters] = React.useState(false);

  // Selection and modal states
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  const [detailItem, setDetailItem] = React.useState<ApiNotificationItem | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<{ id?: string; bulk?: boolean } | null>(null);

  // Fetch notifications using the integrated API
  const { data: apiResponse, isLoading, isFetching } = useQuery({
    queryKey: [
      "dashboardNotificationsList",
      page,
      pageSize,
      statusFilter,
      typeFilter,
      searchQuery,
      dateFrom,
      dateTo,
    ],
    queryFn: () =>
      fetchDashboardNotifications({
        page,
        page_size: pageSize,
        search: searchQuery || undefined,
        is_read: statusFilter === "unread" ? "false" : statusFilter === "read" ? "true" : "all",
        notification_type: typeFilter !== "ALL" ? typeFilter : undefined,
        date_from: dateFrom || undefined,
        date_to: dateTo || undefined,
      }),
  });

  // Fallback to mock data if backend call fails
  const { data: mockFallback } = useQuery({
    queryKey: [
      "notificationsListMock",
      page,
      pageSize,
      statusFilter,
      typeFilter,
      searchQuery,
    ],
    queryFn: () =>
      mockApi.getNotifications({
        page,
        pageSize,
        filter: statusFilter,
        category: typeFilter !== "ALL" ? typeFilter : undefined,
        search: searchQuery,
      }),
    enabled: apiResponse?.success === false,
  });

  const isApiSuccess = apiResponse?.success && apiResponse?.data;

  // Resolved list of notifications
  const notifications: ApiNotificationItem[] = React.useMemo(() => {
    if (isApiSuccess && apiResponse.data.results) {
      return apiResponse.data.results;
    }
    if (mockFallback?.notifications) {
      return mockFallback.notifications.map((m) => ({
        id: m.id,
        title: m.title,
        message: m.message,
        notification_type: m.category ? m.category.toUpperCase() : "SYSTEM",
        is_read: m.read,
        created_at: m.createdAt || new Date().toISOString(),
        updated_at: m.createdAt || new Date().toISOString(),
        target_id: null,
      }));
    }
    return [];
  }, [isApiSuccess, apiResponse, mockFallback]);

  // Counts
  const totalCount = isApiSuccess
    ? apiResponse.data.total_count ?? apiResponse.data.count ?? 0
    : mockFallback?.totalCount ?? 0;

  const unreadCount = isApiSuccess
    ? apiResponse.data.unread_count ?? 0
    : mockFallback?.unreadCount ?? 0;

  const readCount = isApiSuccess
    ? apiResponse.data.read_count ?? Math.max(0, totalCount - unreadCount)
    : Math.max(0, totalCount - unreadCount);

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  // Mutations
  // 1. Mark All / Selected as Read (POST /api/v1/dashboard/notifications/mark-read/)
  const { mutate: handleBulkMarkRead, isPending: isMarkingBulk } = useMutation({
    mutationFn: async (payload: { notification_ids?: string[]; mark_all?: boolean }) => {
      if (isApiSuccess) {
        return markNotificationsAsReadBulk(payload);
      }
      if (payload.mark_all) return mockApi.markNotificationsRead();
      return true;
    },
    onSuccess: (res: any) => {
      if (!isApiSuccess || res?.success) {
        queryClient.invalidateQueries({ queryKey: ["dashboardNotificationsList"] });
        queryClient.invalidateQueries({ queryKey: ["dashboardNotificationsBell"] });
        setSelectedIds([]);
        toast.success(res?.data?.message || "Notifications marked as read");
      } else {
        toast.error(res?.message || "Failed to mark notifications as read");
      }
    },
    onError: () => toast.error("Failed to mark notifications as read"),
  });

  // 2. Mark Single as Read (PATCH /api/v1/dashboard/notifications/<uuid:pk>/read/)
  const { mutate: handleSingleMarkRead } = useMutation({
    mutationFn: async (id: string) => {
      if (isApiSuccess) {
        return markNotificationAsRead(id);
      }
      return mockApi.markNotificationAsRead(id);
    },
    onSuccess: (res: any, id: string) => {
      queryClient.invalidateQueries({ queryKey: ["dashboardNotificationsList"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardNotificationsBell"] });
      if (detailItem && detailItem.id === id) {
        setDetailItem((prev) => (prev ? { ...prev, is_read: true } : null));
      }
    },
  });

  // 3. Delete Single (DELETE /api/v1/dashboard/notifications/<uuid:pk>/)
  const { mutate: handleSingleDelete, isPending: isDeletingSingle } = useMutation({
    mutationFn: async (id: string) => {
      if (isApiSuccess) {
        return deleteNotification(id);
      }
      return mockApi.deleteNotification(id);
    },
    onSuccess: (res: any) => {
      if (!isApiSuccess || res?.success) {
        queryClient.invalidateQueries({ queryKey: ["dashboardNotificationsList"] });
        queryClient.invalidateQueries({ queryKey: ["dashboardNotificationsBell"] });
        setDeleteTarget(null);
        if (detailItem) setDetailItem(null);
        toast.success("Notification deleted");
      } else {
        toast.error(res?.message || "Failed to delete notification");
      }
    },
    onError: () => toast.error("Failed to delete notification"),
  });

  // 4. Bulk Delete (POST /api/v1/dashboard/notifications/bulk-delete/)
  const { mutate: handleBulkDelete, isPending: isDeletingBulk } = useMutation({
    mutationFn: async (ids: string[]) => {
      if (isApiSuccess) {
        return bulkDeleteNotifications(ids);
      }
      return mockApi.deleteMultipleNotifications(ids);
    },
    onSuccess: (res: any) => {
      if (!isApiSuccess || res?.success) {
        queryClient.invalidateQueries({ queryKey: ["dashboardNotificationsList"] });
        queryClient.invalidateQueries({ queryKey: ["dashboardNotificationsBell"] });
        setSelectedIds([]);
        setDeleteTarget(null);
        toast.success(res?.data?.message || "Selected notifications deleted");
      } else {
        toast.error(res?.message || "Failed to delete selected notifications");
      }
    },
    onError: () => toast.error("Failed to delete notifications"),
  });

  // Selection handlers
  const isAllSelected =
    notifications.length > 0 && notifications.every((n) => selectedIds.includes(n.id));

  const handleToggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(notifications.map((n) => n.id));
    }
  };

  const handleToggleSelectRow = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.bulk) {
      handleBulkDelete(selectedIds);
    } else if (deleteTarget.id) {
      handleSingleDelete(deleteTarget.id);
    }
  };

  // Styling helper for notification_type
  const getTypeConfig = (type: string) => {
    switch (type?.toUpperCase()) {
      case "COACH_APPLICATION":
      case "COACHES":
        return {
          label: "Coach Application",
          icon: <MdSupervisedUserCircle className="w-4 h-4 text-teal-600" />,
          bg: "bg-teal-50 text-teal-700 border-teal-100",
        };
      case "PAYOUT_REQUEST":
        return {
          label: "Payout Request",
          icon: <MdAccountBalanceWallet className="w-4 h-4 text-emerald-700" />,
          bg: "bg-emerald-50 text-emerald-800 border-emerald-100",
        };
      case "PAYMENT":
      case "FINANCIAL":
        return {
          label: "Payment",
          icon: <MdPayment className="w-4 h-4 text-green-700" />,
          bg: "bg-green-50 text-green-800 border-green-100",
        };
      case "REPORT":
      case "REPORTS":
        return {
          label: "Report / Moderation",
          icon: <MdFlag className="w-4 h-4 text-rose-600" />,
          bg: "bg-rose-50 text-rose-700 border-rose-100",
        };
      case "USER":
      case "USERS":
        return {
          label: "User Event",
          icon: <MdPerson className="w-4 h-4 text-blue-600" />,
          bg: "bg-blue-50 text-blue-700 border-blue-100",
        };
      case "SESSION":
      case "SESSIONS":
        return {
          label: "Session",
          icon: <MdCalendarMonth className="w-4 h-4 text-emerald-600" />,
          bg: "bg-emerald-50 text-emerald-700 border-emerald-100",
        };
      default:
        return {
          label: "System",
          icon: <MdInfoOutline className="w-4 h-4 text-slate-600" />,
          bg: "bg-slate-50 text-slate-700 border-slate-200",
        };
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Top Stat Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Notifications"
          value={totalCount}
          icon={<MdNotifications className="w-6 h-6 text-primary" />}
          iconBg="bg-emerald-50"
          iconColor="text-primary"
        />
        <StatCard
          title="Unread Alerts"
          value={unreadCount}
          icon={<MdMarkEmailUnread className="w-6 h-6 text-amber-600" />}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
        />
        <StatCard
          title="Read Notifications"
          value={readCount}
          icon={<MdDrafts className="w-6 h-6 text-teal-600" />}
          iconBg="bg-teal-50"
          iconColor="text-teal-600"
        />
        <StatCard
          title="Action / Reports"
          value={notifications.filter((n) => n.notification_type?.toUpperCase() === "REPORT").length}
          icon={<MdWarningAmber className="w-6 h-6 text-rose-600" />}
          iconBg="bg-rose-50"
          iconColor="text-rose-600"
        />
      </div>

      {/* Main Feed Card */}
      <div className="bg-white border border-border rounded-2xl shadow-sm overflow-hidden flex flex-col">
        {/* Header & Controls Toolbar */}
        <div className="p-6 border-b border-border/80 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                All Notifications
              </h2>
              <p className="text-xs text-[#6D6D6D] mt-0.5">
                Review, filter, and moderate admin notifications and platform alerts.
              </p>
            </div>

            {/* Global Actions */}
            <div className="flex items-center gap-2 flex-wrap">
              {unreadCount > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleBulkMarkRead({ mark_all: true })}
                  disabled={isMarkingBulk}
                  className="text-xs font-semibold gap-1.5 border-border hover:bg-card"
                >
                  <MdDoneAll className="w-4 h-4 text-primary" />
                  <span>Mark All Read</span>
                </Button>
              )}

              {selectedIds.length > 0 && (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleBulkMarkRead({ notification_ids: selectedIds })}
                    disabled={isMarkingBulk}
                    className="text-xs font-semibold gap-1.5 border-border hover:bg-card"
                  >
                    <MdDoneAll className="w-4 h-4 text-primary" />
                    <span>Mark Selected Read ({selectedIds.length})</span>
                  </Button>

                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setDeleteTarget({ bulk: true })}
                    disabled={isDeletingBulk}
                    className="text-xs font-semibold gap-1.5"
                  >
                    <MdDeleteOutline className="w-4 h-4" />
                    <span>Delete Selected ({selectedIds.length})</span>
                  </Button>
                </>
              )}

              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAdvancedFilters((prev) => !prev)}
                className={`text-xs font-semibold gap-1.5 ${
                  showAdvancedFilters ? "text-primary bg-emerald-50" : "text-[#6D6D6D]"
                }`}
              >
                <MdFilterList className="w-4 h-4" />
                <span>Filters</span>
              </Button>
            </div>
          </div>

          {/* Search & Main Filter Controls */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pt-2">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <MdSearch className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-[#6D6D6D]" />
              <input
                type="text"
                placeholder="Search across title, message, or type..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                className="w-full bg-white border border-border rounded-xl pl-10 pr-9 py-2 text-xs md:text-sm text-slate-800 placeholder-[#6D6D6D]/60 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-sans"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setPage(1);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6D6D6D] hover:text-slate-800 cursor-pointer"
                >
                  <MdClose className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Quick Filter Controls */}
            <div className="flex items-center gap-2 flex-wrap">
              {/* Read Status Switcher */}
              <div className="flex items-center gap-1 bg-[#f4f7f4] p-1 rounded-xl">
                {(["all", "unread", "read"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      setStatusFilter(tab);
                      setPage(1);
                    }}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all cursor-pointer ${
                      statusFilter === tab
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-[#6D6D6D] hover:text-slate-900"
                    }`}
                  >
                    {tab}
                    {tab === "unread" && unreadCount > 0 && ` (${unreadCount})`}
                  </button>
                ))}
              </div>

              {/* Notification Type Selector */}
              <select
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value);
                  setPage(1);
                }}
                className="bg-white border border-border rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
              >
                {NOTIFICATION_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Advanced Date Range Filters (Collapsible) */}
          {showAdvancedFilters && (
            <div className="p-4 bg-[#f8faf8] border border-border/80 rounded-xl flex flex-wrap items-center gap-4 animate-in fade-in duration-200">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <span>Date From:</span>
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => {
                    setDateFrom(e.target.value);
                    setPage(1);
                  }}
                  className="bg-white border border-border rounded-lg px-2.5 py-1.5 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <span>Date To:</span>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => {
                    setDateTo(e.target.value);
                    setPage(1);
                  }}
                  className="bg-white border border-border rounded-lg px-2.5 py-1.5 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              {(dateFrom || dateTo) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setDateFrom("");
                    setDateTo("");
                    setPage(1);
                  }}
                  className="text-xs h-8 text-rose-600 hover:bg-rose-50"
                >
                  Clear Dates
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Notifications Table Body */}
        <div className="overflow-x-auto min-h-[320px]">
          {isLoading ? (
            // Skeleton Loader
            <div className="divide-y divide-border/60">
              {[1, 2, 3, 4, 5].map((idx) => (
                <div key={idx} className="p-4 flex items-center gap-4 animate-pulse">
                  <div className="w-5 h-5 bg-zinc-200 rounded shrink-0" />
                  <div className="w-10 h-10 bg-zinc-200 rounded-xl shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 bg-zinc-200 rounded w-1/4" />
                    <div className="h-3 bg-zinc-100 rounded w-2/3" />
                  </div>
                  <div className="w-20 h-6 bg-zinc-100 rounded-lg shrink-0" />
                  <div className="w-24 h-4 bg-zinc-100 rounded shrink-0" />
                </div>
              ))}
            </div>
          ) : notifications.length === 0 ? (
            // Empty State
            <div className="py-20 px-6 text-center flex flex-col items-center justify-center">
              <div className="w-16 h-16 rounded-2xl bg-[#f4f7f4] border border-border flex items-center justify-center text-[#6D6D6D]/60 mb-4">
                <MdNotificationsNone className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-slate-800">No notifications found</h3>
              <p className="text-xs text-[#6D6D6D] max-w-sm mt-1 mb-4">
                {searchQuery || statusFilter !== "all" || typeFilter !== "ALL" || dateFrom || dateTo
                  ? "No matching alerts found for your active filters. Try resetting search parameters."
                  : "You're all caught up! New notifications will show up here."}
              </p>
              {(searchQuery || statusFilter !== "all" || typeFilter !== "ALL" || dateFrom || dateTo) && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchQuery("");
                    setStatusFilter("all");
                    setTypeFilter("ALL");
                    setDateFrom("");
                    setDateTo("");
                    setPage(1);
                  }}
                  className="text-xs"
                >
                  Reset All Filters
                </Button>
              )}
            </div>
          ) : (
            // Table view
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-card/50 border-b border-border text-[11px] font-bold text-[#6D6D6D] uppercase tracking-wider">
                  <th className="py-3 px-4 w-12 text-center">
                    <input
                      type="checkbox"
                      checked={isAllSelected}
                      onChange={handleToggleSelectAll}
                      className="w-4 h-4 rounded border-border text-primary focus:ring-primary cursor-pointer accent-[#0da34c]"
                      aria-label="Select all"
                    />
                  </th>
                  <th className="py-3 px-4 min-w-[300px]">Notification</th>
                  <th className="py-3 px-4 w-40">Type</th>
                  <th className="py-3 px-4 w-36">Time</th>
                  <th className="py-3 px-4 w-28">Status</th>
                  <th className="py-3 px-4 w-36 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {notifications.map((item) => {
                  const isSelected = selectedIds.includes(item.id);
                  const { label, icon, bg } = getTypeConfig(item.notification_type);
                  const relativeTime = formatRelativeTime(item.created_at);

                  return (
                    <tr
                      key={item.id}
                      onClick={() => setDetailItem(item)}
                      className={`group hover:bg-card/60 transition-colors cursor-pointer ${
                        isSelected ? "bg-emerald-50/40" : item.is_read ? "bg-white" : "bg-emerald-50/20"
                      }`}
                    >
                      {/* Checkbox */}
                      <td
                        className="py-3.5 px-4 text-center"
                        onClick={(e) => handleToggleSelectRow(item.id, e)}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {}}
                          className="w-4 h-4 rounded border-border text-primary focus:ring-primary cursor-pointer accent-[#0da34c]"
                        />
                      </td>

                      {/* Content */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-start gap-3">
                          <div
                            className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${bg}`}
                          >
                            {icon}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-xs md:text-sm truncate ${
                                  item.is_read
                                    ? "font-semibold text-slate-800"
                                    : "font-bold text-slate-900"
                                }`}
                              >
                                {item.title}
                              </span>
                              {!item.is_read && (
                                <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
                              )}
                            </div>
                            <p className="text-xs text-[#6D6D6D] line-clamp-1 mt-0.5 max-w-xl">
                              {item.message}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Type Badge */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${bg}`}
                        >
                          {label}
                        </span>
                      </td>

                      {/* Timestamp */}
                      <td
                        className="py-3.5 px-4 text-xs text-[#6D6D6D] font-medium whitespace-nowrap"
                        title={formatFullDateTime(item.created_at)}
                      >
                        {relativeTime}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        {item.is_read ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-zinc-100 text-zinc-600">
                            Read
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#0da34c]" />
                            Unread
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td
                        className="py-3.5 px-4 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-end gap-1">
                          {/* Toggle Read */}
                          {!item.is_read && (
                            <button
                              type="button"
                              onClick={() => handleSingleMarkRead(item.id)}
                              className="p-1.5 rounded-lg text-[#6D6D6D] hover:text-slate-800 hover:bg-zinc-100 transition-colors cursor-pointer"
                              title="Mark as read"
                            >
                              <MdDrafts className="w-4 h-4 text-primary" />
                            </button>
                          )}

                          {/* Delete */}
                          <button
                            type="button"
                            onClick={() => setDeleteTarget({ id: item.id })}
                            className="p-1.5 rounded-lg text-[#6D6D6D] hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Delete notification"
                          >
                            <MdDeleteOutline className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination Footer */}
        {totalCount > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-border text-xs text-[#6D6D6D]">
            <div>
              Showing {(page - 1) * pageSize + 1} to {Math.min(page * pageSize, totalCount)} of{" "}
              {totalCount} notifications
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1 || isFetching}
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                className="text-xs h-8 px-3 border-border hover:bg-card cursor-pointer"
              >
                Previous
              </Button>

              <span className="px-2 font-medium text-slate-800">
                Page {page} of {totalPages}
              </span>

              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages || isFetching}
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                className="text-xs h-8 px-3 border-border hover:bg-card cursor-pointer"
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Notification Detail Modal */}
      <Modal
        isOpen={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        size="md"
        showCloseButton={true}
      >
        {detailItem && (
          <div className="space-y-4 font-sans text-left">
            <div className="flex items-start gap-3">
              <div
                className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                  getTypeConfig(detailItem.notification_type).bg
                }`}
              >
                {getTypeConfig(detailItem.notification_type).icon}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                      getTypeConfig(detailItem.notification_type).bg
                    }`}
                  >
                    {getTypeConfig(detailItem.notification_type).label}
                  </span>
                  <span className="text-xs text-[#6D6D6D]">
                    {formatRelativeTime(detailItem.created_at)}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 mt-1">
                  {detailItem.title}
                </h3>
              </div>
            </div>

            <div className="bg-[#f8faf8] border border-border/80 rounded-xl p-4 text-xs md:text-sm text-slate-700 leading-relaxed font-sans whitespace-pre-wrap">
              {detailItem.message}
            </div>

            {/* Metadata (if available) */}
            {detailItem.metadata && Object.keys(detailItem.metadata).length > 0 && (
              <div className="p-3 bg-zinc-50 border border-zinc-200/80 rounded-xl text-xs space-y-1">
                <span className="font-bold text-slate-700">Metadata:</span>
                <pre className="text-[11px] text-[#6D6D6D] overflow-x-auto">
                  {JSON.stringify(detailItem.metadata, null, 2)}
                </pre>
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-border">
              <div className="flex items-center gap-2">
                {!detailItem.is_read && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleSingleMarkRead(detailItem.id)}
                    className="text-xs font-semibold gap-1.5"
                  >
                    <MdDoneAll className="w-4 h-4 text-primary" />
                    <span>Mark Read</span>
                  </Button>
                )}

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setDeleteTarget({ id: detailItem.id })}
                  className="text-xs font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                >
                  <MdDeleteOutline className="w-4 h-4 mr-1" />
                  Delete
                </Button>
              </div>

              {getTargetRoute(detailItem.notification_type, detailItem.target_id) !==
                "/dashboard/notifications" && (
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => {
                    const route = getTargetRoute(
                      detailItem.notification_type,
                      detailItem.target_id
                    );
                    setDetailItem(null);
                    router.push(route);
                  }}
                  className="text-xs font-bold gap-1.5"
                >
                  <span>Go to Section</span>
                  <MdOpenInNew className="w-3.5 h-3.5" />
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        size="sm"
        showCloseButton={false}
      >
        <div className="p-1 space-y-4 font-sans text-left">
          <h3 className="text-lg font-bold text-slate-800 tracking-tight">
            {deleteTarget?.bulk
              ? `Delete ${selectedIds.length} Notifications?`
              : "Delete Notification?"}
          </h3>
          <p className="text-xs md:text-sm text-[#6D6D6D] leading-relaxed">
            {deleteTarget?.bulk
              ? `Are you sure you want to permanently delete the selected ${selectedIds.length} notifications? This action cannot be undone.`
              : "Are you sure you want to delete this notification from your feed?"}
          </p>
          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDeleteTarget(null)}
              className="flex-1 font-bold"
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              disabled={isDeletingSingle || isDeletingBulk}
              onClick={handleConfirmDelete}
              className="flex-1 font-bold"
            >
              {isDeletingSingle || isDeletingBulk ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
