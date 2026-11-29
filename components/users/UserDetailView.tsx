"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchUserDetail, updateUserStatus } from "@/services/user.service";
import UserActionModal, { ActionType } from "./UserActionModal";
import SendMessageModal from "@/components/dashboard/SendMessageModal";
import { Button } from "@/components/ui/button";
import {
  MdArrowBack,
  MdMoreHoriz,
  MdCalendarToday,
  MdEvent,
  MdAttachMoney,
  MdAccessTime,
  MdBook,
  MdMessage,
  MdCall,
} from "react-icons/md";
import { toast } from "sonner";

interface UserDetailViewProps {
  userId: string;
}

export default function UserDetailView({ userId }: UserDetailViewProps) {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [pendingAction, setPendingAction] = React.useState<ActionType>(null);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [isMessageModalOpen, setIsMessageModalOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const queryClient = useQueryClient();
  const { data: userDetailResponse, isLoading: isUserLoading, refetch } = useQuery({
    queryKey: ["userDetail", userId],
    queryFn: () => fetchUserDetail(userId),
    enabled: !!userId,
  });
  console.log(userDetailResponse)
  const rawData = userDetailResponse?.data;


  const parsePrimitive = (val: any, fallback: string | number = ""): string | number => {
    if (val === null || val === undefined) return fallback;
    if (typeof val === "object" && !Array.isArray(val)) {
      return val.count ?? val.label ?? val.value ?? val.name ?? fallback;
    }
    return val;
  };

  const parseMetric = (val: any, defaultCount: string | number = 0, defaultLabel: string = "") => {
    if (val === null || val === undefined) {
      return { count: defaultCount, label: defaultLabel };
    }
    if (typeof val === "object" && !Array.isArray(val)) {
      const count = val.count ?? val.value ?? val.number ?? defaultCount;
      const label = val.label ?? val.text ?? defaultLabel;
      return { count, label };
    }
    return { count: val, label: defaultLabel };
  };

  const formatDays = (val: any) => {
    if (val === null || val === undefined) return "0 Days";
    if (typeof val === "number") return `${val} Days`;
    return val;
  };

  const user = rawData
    ? {
      id: parsePrimitive(rawData.id, userId) as string,
      name: parsePrimitive(rawData.full_name || rawData.name || rawData.email?.split("@")[0], "User") as string,
      email: parsePrimitive(rawData.email, "") as string,
      avatar:
        (parsePrimitive(rawData.avatar, "") as string) ||
        "/default-avatar.svg",
      status: parsePrimitive(rawData.status, "Active") as string,
      joinDate: parsePrimitive(rawData.join_date || rawData.joinDate, "N/A") as string,
      noContactDays: formatDays(rawData.no_contact_days ?? rawData.noContactDays),
      totalSessions: parsePrimitive(rawData.total_sessions ?? rawData.totalSessions, 0),
      totalSpent: parsePrimitive(rawData.total_spent ?? rawData.totalSpent, "$0.00"),
      lastActive: parsePrimitive(rawData.last_active || rawData.lastActive, "Recently"),
      activityOverview: {
        journalEntries: parseMetric(
          rawData.activity_overview?.journal_entries ?? rawData.activityOverview?.journalEntries,
          0,
          "Total Entries"
        ),
        totalTexts: parseMetric(
          rawData.activity_overview?.total_text_with_coaches ??
          rawData.activity_overview?.total_texts ??
          rawData.activityOverview?.totalTexts,
          0,
          "Total Message"
        ),
        totalCalls: parseMetric(
          rawData.activity_overview?.total_call_with_coaches ??
          rawData.activity_overview?.total_calls ??
          rawData.activityOverview?.totalCalls,
          0,
          "Total Entries"
        ),
        timeRelapsed: parseMetric(
          rawData.activity_overview?.time_relapsed ?? rawData.activityOverview?.timeRelapsed,
          "0 Days",
          "Since last contact"
        ),
      },
    }
    : null;

  // Outside click handler to close dropdown menu
  React.useEffect(() => {
    const handleOutsideClick = () => {
      setIsMenuOpen(false);
    };
    window.addEventListener("click", handleOutsideClick);
    return () => window.removeEventListener("click", handleOutsideClick);
  }, []);

  const toggleMenu = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMenuOpen((prev) => !prev);
  };

  const initiateAction = (e: React.MouseEvent, action: ActionType) => {
    e.stopPropagation();
    setIsMenuOpen(false);
    setPendingAction(action);
    setIsModalOpen(true);
  };

  const handleCancelAction = () => {
    setIsModalOpen(false);
    setPendingAction(null);
  };

  const handleConfirmAction = async () => {
    if (!userId || !pendingAction) return;
    setIsSubmitting(true);

    let targetStatus = "active";
    if (pendingAction === "block") targetStatus = "blocked";
    if (pendingAction === "flag") targetStatus = "flagged";
    if (pendingAction === "activate") targetStatus = "active";

    try {
      const res = await updateUserStatus(userId, targetStatus);
      if (res.success) {
        toast.success(res?.data?.message || `User status updated to ${targetStatus}`);
        refetch();
        await queryClient.invalidateQueries({
          queryKey: ["dashboardUsers"],
          refetchType: "all",
        });
        await queryClient.invalidateQueries({
          queryKey: ["userStats"],
          refetchType: "all",
        });
      } else {
        toast.error(res?.data?.status?.[0] || res?.message || "Failed to update status");
        console.error("Failed to update status:", res.message);
      }
    } catch (err) {
      console.error("Error updating status:", err);
    } finally {
      setIsSubmitting(false);
      setIsModalOpen(false);
      setPendingAction(null);
    }
  };

  const getModalContent = () => {
    if (pendingAction === "block") {
      return {
        title: "Are You sure About Blocking the Person?",
        subtext: "Your request has been submitted. The account status will be updated.",
      };
    }
    if (pendingAction === "flag") {
      return {
        title: "Are You sure About Marking the Person Flagged?",
        subtext: "Your request has been submitted. The user profile will be flagged.",
      };
    }
    return {
      title: "You are Activating the Account",
      subtext: "Your request has been submitted. The user account will be activated.",
    };
  };

  if (isUserLoading) {
    return (
      <div className="space-y-6 font-sans animate-pulse">
        <div className="h-6 bg-zinc-100 rounded w-20" />
        <div className="bg-white border border-border p-6 rounded-2xl h-40" />
        <div className="grid grid-cols-4 gap-4 h-24" />
        <div className="bg-white border border-border p-6 rounded-2xl h-80" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-16 font-sans">
        <h3 className="text-xl font-bold text-slate-800">User Not Found</h3>
        <p className="text-sm text-[#6D6D6D] mt-2">The requested user profile does not exist or has been deleted.</p>
        <Button
          variant="outline"
          onClick={() => router.push("/dashboard/users")}
          className="mt-6 cursor-pointer"
        >
          Return to Users Directory
        </Button>
      </div>
    );
  }

  const modalContent = getModalContent();

  return (
    <div className="space-y-6 font-sans animate-in fade-in duration-300">
      {/* Back Button */}
      <div>
        <button
          onClick={() => router.push("/dashboard/users")}
          className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#6D6D6D] hover:text-[#0da34c] transition-colors cursor-pointer"
        >
          <MdArrowBack className="w-4 h-4" />
          <span>Back</span>
        </button>
      </div>

      {/* User Bio Header Card */}
      <div className="bg-white border border-border rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-border shrink-0 bg-zinc-50">
            <Image
              src={user.avatar}
              alt={user.name}
              width={96}
              height={96}
              unoptimized
              className="object-cover w-full h-full"
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  "/default-avatar.svg";
              }}
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-slate-800 tracking-tight">{user.name}</h2>
              <span
                className={`
                  inline-flex px-2 py-0.5 rounded text-[11px] font-semibold uppercase tracking-wider
                  ${user.status === "Active" || user.status === "APPROVED" || user.status === "Approved"
                    ? "bg-emerald-50 text-[#0da34c] border border-emerald-100"
                    : ""
                  }
                  ${user.status === "Pending" || user.status === "PENDING"
                    ? "bg-sky-50 text-sky-600 border border-sky-100"
                    : ""
                  }
                  ${user.status === "Flagged" || user.status === "Rejected" || user.status === "REJECTED"
                    ? "bg-amber-50 text-amber-600 border border-amber-100"
                    : ""
                  }
                  ${user.status === "Blocked" || user.status === "Suspended" || user.status === "SUSPENDED"
                    ? "bg-red-50 text-red-500 border border-red-100"
                    : ""
                  }
                `}
              >
                {user.status}
              </span>
            </div>
            <p className="text-[14px] text-[#6D6D6D]">{user.email}</p>
            <p className="text-xs text-[#6D6D6D]/80 flex items-center gap-1.5 pt-0.5">
              <MdCalendarToday className="w-3.5 h-3.5" />
              Joined {user.joinDate}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3.5 relative">
          <Button
            onClick={() => setIsMessageModalOpen(true)}
            className="bg-[#0da34c] hover:bg-[#0da34c]/95 text-white font-semibold text-sm px-6 h-10 shadow-sm cursor-pointer"
          >
            Message
          </Button>

          <button
            onClick={toggleMenu}
            className="p-2 border border-border hover:bg-zinc-50 rounded-xl transition-colors cursor-pointer"
            aria-label="More options"
          >
            <MdMoreHoriz className="w-6 h-6 text-[#6D6D6D]" />
          </button>

          {isMenuOpen && (
            <div
              className="absolute right-0 top-12 z-30 w-44 bg-white border border-border rounded-xl shadow-lg p-1.5 animate-in fade-in slide-in-from-top-1 duration-100 flex flex-col whitespace-normal"
              onClick={(e) => e.stopPropagation()}
            >
              {user.status?.toLowerCase() !== "active" &&
                user.status?.toLowerCase() !== "approved" && (
                  <button
                    onClick={(e) => initiateAction(e, "activate")}
                    className="w-full px-3.5 py-2 text-xs font-semibold text-[#6D6D6D] hover:bg-[#f8faf8] hover:text-[#0da34c] rounded-lg transition-colors text-left cursor-pointer"
                  >
                    Activate
                  </button>
                )}
              {user.status?.toLowerCase() !== "flagged" &&
                user.status?.toLowerCase() !== "rejected" && (
                  <button
                    onClick={(e) => initiateAction(e, "flag")}
                    className="w-full px-3.5 py-2 text-xs font-semibold text-[#6D6D6D] hover:bg-[#f8faf8] hover:text-amber-600 rounded-lg transition-colors text-left cursor-pointer"
                  >
                    Mark Flag
                  </button>
                )}
              {user.status?.toLowerCase() !== "blocked" &&
                user.status?.toLowerCase() !== "suspended" && (
                  <button
                    onClick={(e) => initiateAction(e, "block")}
                    className="w-full px-3.5 py-2 text-xs font-semibold text-red-500 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors text-left cursor-pointer"
                  >
                    Block Account
                  </button>
                )}
            </div>
          )}
        </div>
      </div>

      {/* Row of 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-border p-5 rounded-2xl shadow-sm hover:shadow-md transition-all flex items-center gap-4 min-h-[100px]">
          <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-orange-50 text-orange-600 shrink-0">
            <MdCalendarToday className="w-5.5 h-5.5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6D6D6D]">No Contact Days</p>
            <p className="text-2xl font-bold text-slate-800 mt-0.5">{user?.noContactDays || ""}</p>
          </div>
        </div>

        <div className="bg-white border border-border p-5 rounded-2xl shadow-sm hover:shadow-md transition-all flex items-center gap-4 min-h-[100px]">
          <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-purple-50 text-purple-600 shrink-0">
            <MdEvent className="w-5.5 h-5.5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6D6D6D]">Total Session</p>
            <p className="text-2xl font-bold text-slate-800 mt-0.5">{user.totalSessions}</p>
          </div>
        </div>

        <div className="bg-white border border-border p-5 rounded-2xl shadow-sm hover:shadow-md transition-all flex items-center gap-4 min-h-[100px]">
          <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-emerald-50 text-[#0da34c] shrink-0">
            <MdAttachMoney className="w-5.5 h-5.5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6D6D6D]">Total Spent</p>
            <p className="text-2xl font-bold text-slate-800 mt-0.5">{user.totalSpent}</p>
          </div>
        </div>

        <div className="bg-white border border-border p-5 rounded-2xl shadow-sm hover:shadow-md transition-all flex items-center gap-4 min-h-[100px]">
          <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 shrink-0">
            <MdAccessTime className="w-5.5 h-5.5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6D6D6D]">Last Active</p>
            <p className="text-2xl font-bold text-slate-800 mt-0.5">{user.lastActive}</p>
          </div>
        </div>
      </div>

      {/* Activity Overview */}
      <div className="bg-white border border-border rounded-2xl p-6 shadow-sm">
        <h3 className="text-lg font-bold text-slate-800 mb-5 border-b border-border pb-3">Activity Overview</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#f8faf8] border border-border/80 rounded-xl p-4.5 flex items-center gap-4.5">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-orange-100 text-orange-600 shrink-0">
              <MdBook className="w-5.5 h-5.5" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-slate-800">{user.activityOverview.journalEntries.count}</p>
              <p className="text-xs text-[#6D6D6D]/95 mt-0.5">Journal Entries</p>
              <p className="text-[10px] text-[#6D6D6D]/75 mt-0.5">
                {user.activityOverview.journalEntries.label || "Total Entries"}
              </p>
            </div>
          </div>

          <div className="bg-[#f8faf8] border border-border/80 rounded-xl p-4.5 flex items-center gap-4.5">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-purple-100 text-purple-600 shrink-0">
              <MdMessage className="w-5.5 h-5.5" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-slate-800">{user.activityOverview.totalTexts.count}</p>
              <p className="text-xs text-[#6D6D6D]/95 mt-0.5">Total Text with coaches</p>
              <p className="text-[10px] text-[#6D6D6D]/75 mt-0.5">
                {user.activityOverview.totalTexts.label || "Total Message"}
              </p>
            </div>
          </div>

          <div className="bg-[#f8faf8] border border-border/80 rounded-xl p-4.5 flex items-center gap-4.5">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-100 text-blue-600 shrink-0">
              <MdCall className="w-5.5 h-5.5" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-slate-800">{user.activityOverview.totalCalls.count}</p>
              <p className="text-xs text-[#6D6D6D]/95 mt-0.5">Total Call with coaches</p>
              <p className="text-[10px] text-[#6D6D6D]/75 mt-0.5">
                {user.activityOverview.totalCalls.label || "Total Entries"}
              </p>
            </div>
          </div>

          <div className="bg-[#f8faf8] border border-border/80 rounded-xl p-4.5 flex items-center gap-4.5">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-red-100 text-red-500 shrink-0">
              <MdAccessTime className="w-5.5 h-5.5" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-slate-800">{user.activityOverview.timeRelapsed.count}</p>
              <p className="text-xs text-[#6D6D6D]/95 mt-0.5">Time Relapsed</p>
              <p className="text-[10px] text-[#6D6D6D]/75 mt-0.5">
                {user.activityOverview.timeRelapsed.label || "Since last contact"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      <UserActionModal
        isOpen={isModalOpen}
        action={pendingAction}
        isSubmitting={isSubmitting}
        onConfirm={handleConfirmAction}
        onCancel={handleCancelAction}
      />

      {/* Send Message Modal */}
      <SendMessageModal
        isOpen={isMessageModalOpen}
        onClose={() => setIsMessageModalOpen(false)}
        recipientType="user"
        recipientId={user.id}
        recipientName={user.name}
        recipientEmail={user.email}
      />
    </div>
  );
}
