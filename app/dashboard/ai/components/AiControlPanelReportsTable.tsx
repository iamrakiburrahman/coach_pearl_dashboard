"use client";

import * as React from "react";
import { MdMoreVert, MdWarning, MdBlock, MdInfo } from "react-icons/md";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { warnAiReportUser } from "@/services/aicontrolPanel.service";
import { updateUserStatus } from "@/services/user.service";
import { updateCoachStatus } from "@/services/coach.service";

export interface AiControlPanelReportsTableProps {
  allReports?: any;
}

export default function AiControlPanelReportsTable({ allReports }: AiControlPanelReportsTableProps) {
  const queryClient = useQueryClient();

  // Self-contained active menu state
  const [activeMenuId, setActiveMenuId] = React.useState<string | null>(null);

  // Local modals state
  const [messageModalContent, setMessageModalContent] = React.useState<string | null>(null);
  const [actionModalState, setActionModalState] = React.useState<{
    isOpen: boolean;
    report: any | null;
    type: "warn" | "block" | "view" | null;
  }>({
    isOpen: false,
    report: null,
    type: null,
  });

  // Local state tracking for warned and blocked users/reports
  const [warnedReportIds, setWarnedReportIds] = React.useState<Set<string>>(new Set());
  const [blockedUserIds, setBlockedUserIds] = React.useState<Set<string>>(new Set());

  const [reasonInput, setReasonInput] = React.useState("");
  const [warnSubject, setWarnSubject] = React.useState("Community Guidelines Warning - Coach Pearl");
  const [warnMessage, setWarnMessage] = React.useState(
    "Warning: Inappropriate content was detected on your account. Please review our community guidelines."
  );

  const warnMutation = useMutation({
    mutationFn: ({ id, subject, message }: { id: string; subject: string; message: string }) =>
      warnAiReportUser(id, { subject, message }),
    onSuccess: (res, variables) => {
      console.log(res);
      if (res?.success) {
        toast.success(`Warning issued successfully!`);
        if (variables.id) {
          setWarnedReportIds((prev) => new Set(prev).add(variables.id));
        }
        queryClient.invalidateQueries({ queryKey: ["aiReports"] });
        setActionModalState({ isOpen: false, report: null, type: null });
      } else {
        toast.error(res?.message || "Failed to issue warning.");
      }
    },
    onError: (err: any) => {
      toast.error(err?.message || "Something went wrong while issuing warning.");
    },
  });

  const blockMutation = useMutation({
    mutationFn: ({ userId, userType }: { userId: string; userType: string }) => {
      const isCoach = String(userType).toLowerCase() === "coach";
      if (isCoach) {
        return updateCoachStatus(userId, "blocked");
      }
      return updateUserStatus(userId, "blocked");
    },
    onSuccess: (res, variables) => {
      console.log(res);
      if (res?.success) {
        toast.success(
          `${variables.userType.toLowerCase() === "coach" ? "Coach" : "User"} blocked successfully.`
        );
        if (variables.userId) {
          setBlockedUserIds((prev) => new Set(prev).add(variables.userId));
        }
        queryClient.invalidateQueries({ queryKey: ["aiReports"] });
        queryClient.invalidateQueries({ queryKey: ["dashboardUsers"] });
        queryClient.invalidateQueries({ queryKey: ["userStats"] });
        queryClient.invalidateQueries({ queryKey: ["dashboardCoaches"] });
        setActionModalState({ isOpen: false, report: null, type: null });
        setReasonInput("");
      } else {
        setActionModalState({ isOpen: false, report: null, type: null });
        toast.error(res?.message || "Failed to block.");
      }
    },
    onError: (err: any) => {
      toast.error(err?.message || "Something went wrong while blocking.");
    },
  });

  // Extract results safely from allReports payload
  const apiResults =
    allReports?.results ||
    allReports?.data?.results ||
    allReports?.data ||
    (Array.isArray(allReports) ? allReports : null);

  const displayReports = Array.isArray(apiResults)
    ? apiResults.map((item: any) => {
      let formattedDate = "N/A";
      if (item.created_at) {
        try {
          const dateObj = new Date(item.created_at);
          if (!isNaN(dateObj.getTime())) {
            formattedDate = dateObj.toISOString().split("T")[0];
          } else {
            formattedDate = String(item.created_at);
          }
        } catch {
          formattedDate = String(item.created_at);
        }
      } else if (item.date) {
        formattedDate = item.date;
      }

      const userObj =
        typeof item.user === "object" && item.user !== null
          ? item.user
          : {
            id: item.user_id || item.id,
            name: item.profile_name || item.user_email || "Unknown User",
            email: item.user_email || "No email",
          };

      const itemId = item.id || `rep-${Math.random()}`;
      const targetUid = userObj.id || item.user_id;

      const isBlocked = Boolean(
        item.is_blocked ||
        item.is_user_blocked ||
        item.blocked ||
        item.user_status === "blocked" ||
        (targetUid && blockedUserIds.has(targetUid))
      );

      const isWarned = Boolean(
        item.is_warned ||
        item.is_user_warned ||
        item.warned ||
        (itemId && warnedReportIds.has(itemId))
      );

      return {
        id: itemId,
        user: userObj,
        user_id: userObj.id,
        userId: userObj.id,
        userEmail: item.user_email || userObj.email || "No email",
        profileName: item.profile_name || userObj.name || "Unknown User",
        avatar: item.avatar || userObj.avatar || "/default-avatar.svg",
        userType: item.user_type || "user",
        message: item.message || item.description || "No message content",
        isResolved: Boolean(item.is_resolved),
        isBlocked,
        isWarned,
        date: formattedDate,
        rawItem: item,
      };
    })
    : [];

  // Toggle dropdown menu
  const handleToggleMenu = (e: React.MouseEvent, reportId: string) => {
    e.stopPropagation();
    setActiveMenuId((prev) => (prev === reportId ? null : reportId));
  };

  // Close menus when clicking outside
  React.useEffect(() => {
    const handleOutsideClick = () => {
      setActiveMenuId(null);
    };
    window.addEventListener("click", handleOutsideClick);
    return () => window.removeEventListener("click", handleOutsideClick);
  }, []);

  // Get initials for fallback avatars
  const getInitials = (name: string) => {
    if (!name || name === "Unknown User") return "U";
    return name
      .split(" ")
      .map((part) => part[0])
      .filter(Boolean)
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  // Open Message Modal
  const handleReadMore = (msg: string) => {
    setMessageModalContent(msg);
  };

  // Open Action Modal
  const handleOpenAction = (report: any, type: "warn" | "block" | "view") => {
    setActiveMenuId(null);
    setActionModalState({
      isOpen: true,
      report,
      type,
    });
    setReasonInput("");
    setWarnSubject("Community Guidelines Warning - Coach Pearl");
    setWarnMessage(
      "Warning: Inappropriate content was detected on your account. Please review our community guidelines."
    );
  };

  // Confirm Action submit
  const handleConfirmAction = () => {
    if (!actionModalState.report) return;

    const { type, report } = actionModalState;
    if (type === "warn") {
      warnMutation.mutate({
        id: report.id,
        subject: warnSubject || "Community Guidelines Warning - Coach Pearl",
        message:
          warnMessage ||
          "Warning: Inappropriate content was detected on your account. Please review our community guidelines.",
      });
    } else if (type === "block") {
      const targetUserId = report?.user_id || report?.userId || report?.user?.id || report?.id;
      const userType = report?.userType || report?.user_type || report?.rawItem?.user_type || "user";
      if (!targetUserId) {
        toast.error("User ID missing for blocking.");
        return;
      }
      blockMutation.mutate({ userId: targetUserId, userType });
    }
  };

  return (
    <div className="w-full font-sans">
      <div className="overflow-x-auto -mx-6 border-t border-border pb-44">
        <table className="w-full text-left border-collapse min-w-[750px] font-sans">
          <thead>
            <tr className="bg-zinc-50 border-b border-border text-[13px] font-semibold text-[#6D6D6D] tracking-wide">
              <th className="px-6 py-4">User</th>
              <th className="px-6 py-4">Message</th>
              <th className="px-6 py-4 text-center">Status</th>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-[14px]">
            {displayReports.length > 0 ? (
              displayReports.map((report) => {
                const rawMsg = report.message || "";
                const previewMsg = rawMsg.length > 80 ? rawMsg.substring(0, 80) + "..." : rawMsg;
                const isMenuOpen = activeMenuId === report.id;

                return (
                  <tr key={report.id} className="hover:bg-zinc-50/50 transition-colors">
                    {/* User Column */}
                    <td className="px-6 py-4.5 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="relative w-9 h-9 rounded-full overflow-hidden border border-border shrink-0 bg-zinc-100 flex items-center justify-center text-xs">
                          <img
                            src={report.avatar || "/default-avatar.svg"}
                            alt={report.profileName}
                            className="object-cover w-full h-full"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = "/default-avatar.svg";
                            }}
                          />
                        </div>
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-800 text-sm">{report.profileName}</span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-zinc-100 text-zinc-600 border border-zinc-200">
                              {report.userType}
                            </span>
                          </div>
                          <span className="text-xs text-gray-400">{report.userEmail}</span>
                        </div>
                      </div>
                    </td>

                    {/* Message Column */}
                    <td className="px-6 py-4 max-w-[320px]">
                      <span className="text-[#6D6D6D]">
                        "{previewMsg}"{" "}
                        {rawMsg.length > 80 && (
                          <button
                            type="button"
                            onClick={() => handleReadMore(rawMsg)}
                            className="text-[#0da34c] hover:underline font-semibold cursor-pointer focus:outline-none ml-1 inline-block"
                          >
                            Read more
                          </button>
                        )}
                      </span>
                    </td>

                    {/* Status Column */}
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-md text-[11px] font-semibold ${report.isResolved
                            ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                            : report.isBlocked
                              ? "bg-rose-50 text-rose-600 border border-rose-100"
                              : report.isWarned
                                ? "bg-amber-50 text-amber-600 border border-amber-100"
                                : "bg-amber-50 text-amber-600 border border-amber-100"
                          }`}
                      >
                        {report.isResolved
                          ? "Resolved"

                          : "Need to Resolve"}
                      </span>
                    </td>

                    {/* Date Column */}
                    <td className="px-6 py-4 text-[#6D6D6D] whitespace-nowrap text-xs font-medium">
                      {report.date}
                    </td>

                    {/* Actions Column */}
                    <td className="px-6 py-4 text-center relative whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => handleToggleMenu(e, report.id)}
                        className="p-1.5 hover:bg-zinc-100 rounded-full transition-colors inline-block focus:outline-none cursor-pointer border border-transparent hover:border-border"
                        aria-label="Actions menu"
                      >
                        <MdMoreVert className="w-5 h-5 text-slate-500" />
                      </button>

                      {/* Context Action Menu Dropdown */}
                      {isMenuOpen && (
                        <div
                          className="absolute right-6 top-10 mt-1 z-30 w-44 bg-white border border-border rounded-xl shadow-xl p-2 text-left flex flex-col text-xs font-sans whitespace-normal animate-in fade-in zoom-in-95 duration-150"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => handleOpenAction(report, "view")}
                            className="w-full px-2.5 py-2 text-slate-700 hover:bg-[#f8faf8] hover:text-[#0da34c] rounded-lg transition-colors text-left cursor-pointer flex items-center gap-2 font-medium border-b border-border/60 pb-2"
                          >
                            <MdInfo className="w-4 h-4 text-[#0da34c]" />
                            <span>View Details</span>
                          </button>

                          <span className="px-2.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">
                            Actions
                          </span>
                          <button
                            type="button"
                            onClick={() => !report.isWarned && handleOpenAction(report, "warn")}
                            disabled={report.isWarned}
                            className={`w-full px-2.5 py-2 rounded-lg transition-colors text-left cursor-pointer flex items-center gap-2 font-medium ${report.isWarned
                              ? "text-gray-400 bg-gray-50 cursor-not-allowed"
                              : "text-slate-700 hover:bg-[#f8faf8] hover:text-[#0da34c]"
                              }`}
                          >
                            <MdWarning className={`w-3.5 h-3.5 ${report.isWarned ? "text-gray-400" : "text-amber-500"}`} />
                            <span>{report.isWarned ? "Already Warned" : "Warn User"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => !report.isBlocked && handleOpenAction(report, "block")}
                            disabled={report.isBlocked}
                            className={`w-full px-2.5 py-2 rounded-lg transition-colors text-left cursor-pointer flex items-center gap-2 font-medium ${report.isBlocked
                              ? "text-gray-400 bg-gray-50 cursor-not-allowed"
                              : "text-red-500 hover:bg-red-50 hover:text-red-600"
                              }`}
                          >
                            <MdBlock className={`w-3.5 h-3.5 ${report.isBlocked ? "text-gray-400" : "text-red-500"}`} />
                            <span>{report.isBlocked ? "Already Blocked" : "Block User"}</span>
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-[#6D6D6D] font-medium">
                  No AI moderation reports found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Internal Read More Message Modal */}
      <Modal
        isOpen={Boolean(messageModalContent)}
        onClose={() => setMessageModalContent(null)}
        title="Full Message Log"
      >
        <div className="space-y-4 font-sans">
          <div className="p-4 bg-zinc-50 border border-border rounded-xl text-slate-700 text-sm leading-relaxed whitespace-pre-wrap">
            {messageModalContent}
          </div>
          <div className="flex justify-end">
            <Button
              onClick={() => setMessageModalContent(null)}
              className="bg-[#0da34c] hover:bg-[#0da34c]/90 text-white font-medium px-4 py-2 text-xs rounded-xl"
            >
              Close
            </Button>
          </div>
        </div>
      </Modal>

      {/* Internal Report Detail / Action Modal */}
      <Modal
        isOpen={actionModalState.isOpen}
        onClose={() => setActionModalState({ isOpen: false, report: null, type: null })}
        title={
          actionModalState.type === "view"
            ? "Report Details"
            : `${actionModalState.type === "block" ? "Block" : "Warn"} User`
        }
      >
        {actionModalState.report && (
          <div className="space-y-4 font-sans">
            <div className="bg-zinc-50 p-4 rounded-xl border border-border space-y-3">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[#6D6D6D] font-medium block">User Name</span>
                  <span className="font-bold text-slate-800 text-sm">
                    {actionModalState.report.profileName}
                  </span>
                </div>
                <div>
                  <span className="text-[#6D6D6D] font-medium block">User Email</span>
                  <span className="font-semibold text-slate-700">
                    {actionModalState.report.userEmail}
                  </span>
                </div>
                <div>
                  <span className="text-[#6D6D6D] font-medium block">User Type</span>
                  <span className="font-semibold text-slate-700 uppercase">
                    {actionModalState.report.userType}
                  </span>
                </div>
                <div>
                  <span className="text-[#6D6D6D] font-medium block">Date</span>
                  <span className="font-semibold text-slate-700">{actionModalState.report.date}</span>
                </div>
              </div>
              <div className="border-t border-border pt-2">
                <span className="text-[#6D6D6D] font-medium text-xs block mb-1">Message</span>
                <p className="text-xs text-slate-700 bg-white p-3 rounded-lg border border-border whitespace-pre-wrap">
                  "{actionModalState.report.message}"
                </p>
              </div>
            </div>

            {actionModalState.type === "warn" ? (
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={warnSubject}
                    onChange={(e) => setWarnSubject(e.target.value)}
                    placeholder="Subject..."
                    className="w-full text-xs p-2.5 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-ring text-slate-800 font-medium"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Warning Message
                  </label>
                  <textarea
                    value={warnMessage}
                    onChange={(e) => setWarnMessage(e.target.value)}
                    placeholder="Enter warning message..."
                    className="w-full text-xs p-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-ring resize-none h-24 text-slate-800"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    onClick={() =>
                      setActionModalState({ isOpen: false, report: null, type: null })
                    }
                    className="bg-zinc-100 hover:bg-zinc-200 text-slate-700 font-medium px-4 py-2 text-xs rounded-xl cursor-pointer"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    onClick={handleConfirmAction}
                    disabled={warnMutation.isPending}
                    className="bg-[#0da34c] hover:bg-[#0da34c]/90 text-white font-medium px-4 py-2 text-xs rounded-xl disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {warnMutation.isPending ? "Sending..." : "Send Warning"}
                  </Button>
                </div>
              </div>
            ) : actionModalState.type === "block" ? (
              <div className="space-y-3">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-700 block">
                    Reason for Blocking (Optional)
                  </label>
                  <textarea
                    value={reasonInput}
                    onChange={(e) => setReasonInput(e.target.value)}
                    placeholder="Enter reason for blocking..."
                    className="w-full text-xs p-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-ring resize-none h-20"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    onClick={() =>
                      setActionModalState({ isOpen: false, report: null, type: null })
                    }
                    className="bg-zinc-100 hover:bg-zinc-200 text-slate-700 font-medium px-4 py-2 text-xs rounded-xl cursor-pointer"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    onClick={handleConfirmAction}
                    disabled={blockMutation.isPending}
                    className="bg-red-600 hover:bg-red-700 text-white font-medium px-4 py-2 text-xs rounded-xl cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {blockMutation.isPending ? "Blocking..." : "Confirm Block"}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex justify-end pt-2">
                <Button
                  onClick={() =>
                    setActionModalState({ isOpen: false, report: null, type: null })
                  }
                  className="bg-[#0da34c] hover:bg-[#0da34c]/90 text-white font-medium px-4 py-2 text-xs rounded-xl cursor-pointer"
                >
                  Close
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
