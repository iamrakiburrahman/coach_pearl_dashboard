"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  MdNotifications,
  MdNotificationsNone,
  MdDeleteOutline,
  MdArrowForward,
  MdCalendarMonth,
  MdSupervisedUserCircle,
  MdPerson,
  MdAccountBalanceWallet,
  MdFlag,
  MdInfoOutline,
  MdDoneAll,
  MdMarkEmailUnread,
  MdDrafts,
  MdClose,
  MdPayment,
} from "react-icons/md";
import { Button } from "@/components/ui/button";
import {
  fetchDashboardNotifications,
  markNotificationAsRead,
  markNotificationsAsReadBulk,
  deleteNotification,
  ApiNotificationItem,
} from "@/services/notification.service";
import { mockApi } from "@/lib/mock-data";
import { toast } from "sonner";

// Human-friendly relative time calculator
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
  });
}

// Route mapping for notification types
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

export default function NotificationBell() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const dropdownRef = React.useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = React.useState(false);
  const [filter, setFilter] = React.useState<"all" | "unread">("all");

  // Fetch notifications using the integrated API
  const { data: apiResponse, isLoading } = useQuery({
    queryKey: ["dashboardNotificationsBell", filter],
    queryFn: () =>
      fetchDashboardNotifications({
        page: 1,
        page_size: 6,
        is_read: filter === "unread" ? "false" : "all",
      }),
    refetchInterval: 30000,
  });

  // Fallback to mock data if backend request failed / offline
  const { data: mockFallback } = useQuery({
    queryKey: ["notificationsBellMock", filter],
    queryFn: () => mockApi.getRecentNotifications(6),
    enabled: apiResponse?.success === false,
  });

  // Extract notifications and counters from live response or mock fallback
  const isApiSuccess = apiResponse?.success && apiResponse?.data;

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

  const unreadCount = isApiSuccess
    ? apiResponse.data.unread_count ?? 0
    : mockFallback?.unreadCount ?? 0;

  const totalCount = isApiSuccess
    ? apiResponse.data.total_count ?? apiResponse.data.count ?? notifications.length
    : mockFallback?.totalCount ?? notifications.length;

  // Close dropdown on outside click or ESC key
  React.useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  // Mark all as read mutation (POST /api/v1/dashboard/notifications/mark-read/)
  const { mutate: handleMarkAllAsRead, isPending: isMarkingAll } = useMutation({
    mutationFn: async () => {
      if (isApiSuccess) {
        return markNotificationsAsReadBulk({ mark_all: true });
      }
      return mockApi.markNotificationsRead();
    },
    onSuccess: (res: any) => {
      if (!isApiSuccess || res?.success) {
        queryClient.invalidateQueries({ queryKey: ["dashboardNotificationsBell"] });
        queryClient.invalidateQueries({ queryKey: ["dashboardNotificationsList"] });
        queryClient.invalidateQueries({ queryKey: ["notificationsBell"] });
        toast.success("All notifications marked as read");
      } else {
        toast.error(res?.message || "Failed to mark all as read");
      }
    },
    onError: () => {
      toast.error("Failed to mark notifications as read");
    },
  });

  // Mark single notification as read mutation (PATCH /api/v1/dashboard/notifications/<uuid:pk>/read/)
  const { mutate: handleMarkAsRead } = useMutation({
    mutationFn: async (id: string) => {
      if (isApiSuccess) {
        return markNotificationAsRead(id);
      }
      return mockApi.markNotificationAsRead(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboardNotificationsBell"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardNotificationsList"] });
    },
  });

  // Delete notification mutation (DELETE /api/v1/dashboard/notifications/<uuid:pk>/)
  const { mutate: handleDeleteNotification } = useMutation({
    mutationFn: async (id: string) => {
      if (isApiSuccess) {
        return deleteNotification(id);
      }
      return mockApi.deleteNotification(id);
    },
    onSuccess: (res: any) => {
      if (!isApiSuccess || res?.success) {
        queryClient.invalidateQueries({ queryKey: ["dashboardNotificationsBell"] });
        queryClient.invalidateQueries({ queryKey: ["dashboardNotificationsList"] });
        toast.success("Notification deleted");
      } else {
        toast.error(res?.message || "Failed to delete notification");
      }
    },
    onError: () => {
      toast.error("Failed to delete notification");
    },
  });

  const handleNotificationClick = (item: ApiNotificationItem) => {
    if (!item.is_read) {
      handleMarkAsRead(item.id);
    }
    const target = getTargetRoute(item.notification_type, item.target_id);
    setIsOpen(false);
    router.push(target);
  };

  const handleSeeAll = () => {
    setIsOpen(false);
    router.push("/dashboard/notifications");
  };

  // Icon rendering helper based on backend notification_type
  const getNotificationIcon = (type: string) => {
    switch (type?.toUpperCase()) {
      case "COACH_APPLICATION":
      case "COACHES":
        return {
          icon: <MdSupervisedUserCircle className="w-4 h-4 text-teal-600" />,
          bg: "bg-teal-50 border-teal-100",
        };
      case "PAYOUT_REQUEST":
        return {
          icon: <MdAccountBalanceWallet className="w-4 h-4 text-emerald-700" />,
          bg: "bg-emerald-50 border-emerald-100",
        };
      case "PAYMENT":
      case "FINANCIAL":
        return {
          icon: <MdPayment className="w-4 h-4 text-green-700" />,
          bg: "bg-green-50 border-green-100",
        };
      case "REPORT":
      case "REPORTS":
        return {
          icon: <MdFlag className="w-4 h-4 text-rose-600" />,
          bg: "bg-rose-50 border-rose-100",
        };
      case "USER":
      case "USERS":
        return {
          icon: <MdPerson className="w-4 h-4 text-blue-600" />,
          bg: "bg-blue-50 border-blue-100",
        };
      case "SESSION":
      case "SESSIONS":
        return {
          icon: <MdCalendarMonth className="w-4 h-4 text-emerald-600" />,
          bg: "bg-emerald-50 border-emerald-100",
        };
      default:
        return {
          icon: <MdInfoOutline className="w-4 h-4 text-slate-600" />,
          bg: "bg-slate-50 border-slate-200",
        };
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Notification Bell Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`relative p-2 rounded-full transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/20 ${
          isOpen
            ? "bg-emerald-50 text-primary"
            : "text-foreground/80 hover:text-foreground hover:bg-card"
        }`}
        aria-label="View notifications"
        aria-expanded={isOpen}
        title="Notifications"
      >
        <MdNotifications className="w-6 h-6 text-slate-800" />

        {/* Unread badge dot & counter */}
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-primary text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white shadow-sm animate-in zoom-in-75 duration-200">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* Popover Dropdown directly below Bell */}
      {isOpen && (
        <div
          className="absolute right-0 top-full mt-2 w-[340px] sm:w-[390px] bg-white rounded-2xl border border-border shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150 font-sans"
          role="dialog"
          aria-label="Notification feed"
        >
          {/* Header */}
          <div className="p-4 border-b border-border bg-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center text-primary">
                <MdNotifications className="w-4 h-4 text-primary" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900 tracking-tight leading-none">
                    Notifications
                  </h3>
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-800 rounded-full">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#6D6D6D] mt-0.5">
                  Platform alerts and notifications
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => handleMarkAllAsRead()}
                  disabled={isMarkingAll}
                  className="text-xs font-semibold text-primary hover:text-primary/80 transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  title="Mark all as read"
                >
                  <MdDoneAll className="w-3.5 h-3.5" />
                  <span className="text-[11px]">Mark read</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-lg hover:bg-zinc-100 text-zinc-400 hover:text-zinc-600 transition-colors cursor-pointer"
                aria-label="Close notifications dropdown"
              >
                <MdClose className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="px-4 py-2 bg-card/50 border-b border-border/60 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                filter === "all"
                  ? "bg-white text-slate-900 shadow-sm border border-border/80"
                  : "text-[#6D6D6D] hover:text-slate-800"
              }`}
            >
              All ({totalCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter("unread")}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                filter === "unread"
                  ? "bg-white text-slate-900 shadow-sm border border-border/80"
                  : "text-[#6D6D6D] hover:text-slate-800"
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          {/* Scrollable Notification List */}
          <div className="max-h-[350px] overflow-y-auto p-3 space-y-1.5">
            {isLoading ? (
              // Skeleton Loader
              <div className="space-y-2 p-1">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="flex gap-3 p-2.5 bg-white border border-border/70 rounded-xl animate-pulse"
                  >
                    <div className="w-8 h-8 bg-zinc-200 rounded-xl shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 bg-zinc-200 rounded w-1/3" />
                      <div className="h-2.5 bg-zinc-100 rounded w-5/6" />
                      <div className="h-2 bg-zinc-100 rounded w-1/4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : notifications.length === 0 ? (
              // Empty State
              <div className="py-10 px-4 text-center flex flex-col items-center justify-center">
                <div className="w-12 h-12 rounded-2xl bg-[#f4f7f4] border border-border flex items-center justify-center text-zinc-400 mb-2">
                  <MdNotificationsNone className="w-6 h-6" />
                </div>
                <h4 className="text-xs font-bold text-slate-800">
                  {filter === "unread" ? "No unread alerts" : "No notifications yet"}
                </h4>
                <p className="text-[11px] text-[#6D6D6D] mt-0.5 max-w-[220px]">
                  {filter === "unread"
                    ? "You are all caught up with your platform alerts!"
                    : "When new system alerts arrive, they will appear here."}
                </p>
              </div>
            ) : (
              // Notification items
              notifications.map((item) => {
                const { icon, bg } = getNotificationIcon(item.notification_type);
                const timeString = formatRelativeTime(item.created_at);

                return (
                  <div
                    key={item.id}
                    onClick={() => handleNotificationClick(item)}
                    className={`group relative flex items-start gap-3 p-2.5 rounded-xl border transition-all cursor-pointer ${
                      item.is_read
                        ? "bg-white border-border/60 hover:border-border hover:bg-card/40"
                        : "bg-emerald-50/30 border-emerald-200/80 hover:bg-emerald-50/60"
                    }`}
                  >
                    {/* Type Icon */}
                    <div
                      className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${bg}`}
                    >
                      {icon}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 pr-6">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span
                          className={`text-xs truncate ${
                            item.is_read
                              ? "font-semibold text-slate-800"
                              : "font-bold text-slate-900"
                          }`}
                        >
                          {item.title}
                        </span>
                        {!item.is_read && (
                          <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] text-[#6D6D6D] line-clamp-2 leading-relaxed">
                        {item.message}
                      </p>
                      <div className="flex items-center gap-2 mt-1 text-[10px] text-[#6D6D6D]/75 font-medium">
                        <span>{timeString}</span>
                        {item.notification_type && (
                          <span className="px-1.5 py-0.2 bg-zinc-100 rounded text-[9px] text-zinc-600 font-medium capitalize">
                            {item.notification_type.toLowerCase().replace(/_/g, " ")}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Quick Row Actions */}
                    <div
                      className="absolute top-2 right-2 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {!item.is_read && (
                        <button
                          type="button"
                          onClick={() => handleMarkAsRead(item.id)}
                          className="p-1 rounded-lg hover:bg-zinc-100 text-zinc-400 hover:text-zinc-700 transition-colors cursor-pointer"
                          title="Mark as read"
                        >
                          <MdDrafts className="w-3.5 h-3.5 text-primary" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDeleteNotification(item.id)}
                        className="p-1 rounded-lg hover:bg-red-50 text-zinc-400 hover:text-red-600 transition-colors cursor-pointer"
                        title="Delete notification"
                      >
                        <MdDeleteOutline className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer with "See all notifications" button */}
          <div className="p-3 bg-white border-t border-border">
            <Button
              variant="default"
              size="sm"
              onClick={handleSeeAll}
              className="w-full flex items-center justify-center gap-2 font-bold text-xs h-9 shadow-sm"
            >
              <span>See all notifications</span>
              <MdArrowForward className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
