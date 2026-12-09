"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { Modal } from "@/components/ui/modal";
import {
  MdOutlineReportProblem,
  MdOutlineCalendarToday,
  MdCheckCircleOutline,
  MdPerson,
  MdEmail,
  MdPhone,
  MdOpenInNew,
  MdContentCopy,
  MdCheck,
  MdFlag,
  MdAccessTime,
  MdAttachFile,
  MdArticle,
  MdChatBubbleOutline,
  MdGroups,
  MdFavoriteBorder,
  MdModeComment,
  MdVisibility,
  MdBlock,
  MdDeleteOutline,
  MdVisibilityOff,
  MdWarningAmber,
  MdPauseCircleOutline,
  MdPersonOff,
  MdWarning,
} from "react-icons/md";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchReportDetails,
  moderateDashboardReport,
  type ReportModerationAction,
} from "@/services/report.service";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import Link from "next/link";

export interface ReportParty {
  id?: string;
  full_name?: string | null;
  name?: string | null;
  email?: string | null;
  avatar?: string | null;
  role?: string | null;
  phone?: string | null;
  status?: string | null;
  created_at?: string | null;
}

export interface PostTargetDetails {
  type: "POST";
  id: string;
  post_id?: string | null;
  group_id?: string | null;
  caption: string;
  visibility?: string;
  comment_enabled?: boolean;
  like_count?: number;
  comment_count?: number;
  created_at?: string;
  author?: {
    id?: string | null;
    name?: string | null;
    email?: string | null;
    avatar?: string | null;
  };
  media?: Array<{
    id: string;
    file: string | null;
    media_type: string;
  }>;
}

export interface CommentTargetDetails {
  type: "COMMENT";
  id: string;
  comment_id?: string | null;
  content: string;
  is_anonymous?: boolean;
  created_at?: string;
  post_id?: string | null;
  group_id?: string | null;
  post_caption?: string | null;
  author?: {
    id?: string | null;
    name?: string | null;
    email?: string | null;
    avatar?: string | null;
  };
}

export interface ProfileTargetDetails {
  type: "PROFILE";
  id: string;
  name: string;
  email: string;
  role?: string;
  avatar?: string | null;
  status?: string;
  phone?: string | null;
  bio?: string | null;
  specialty?: string | null;
}

export interface GroupTargetDetails {
  type: "GROUP";
  id: string;
  name: string;
  description?: string | null;
  privacy?: string;
  member_count?: number;
  cover_image?: string | null;
  created_at?: string;
}

export type TargetDetails =
  | PostTargetDetails
  | CommentTargetDetails
  | ProfileTargetDetails
  | GroupTargetDetails
  | Record<string, unknown>;

export interface ReportItemDetail {
  id: string;
  status?: string;
  reason?: string;
  details?: string;
  description?: string;
  target_source?: "USER" | "COACH" | "POST" | "COMMENT" | "GROUP" | string;
  target_id?: string;
  target_details?: TargetDetails | null;
  type?: string;
  report_type?: string;
  category?: string;
  severity?: "Low" | "Medium" | "High" | "Critical" | string;
  priority?: string;
  created_at?: string;
  updated_at?: string;
  date?: string;
  session_id?: string;
  session?: {
    id?: string;
    title?: string;
    date?: string;
  } | string;
  flagged_content?: string;
  message_content?: string;
  content?: string;
  attachments?: Array<{ url: string; name?: string }> | string[] | string;
  screenshot?: string;
  evidence_url?: string;
  resolution_message?: string;
  resolution_note?: string;
  action_taken?: string;
  resolved_at?: string;
  resolution_date?: string;
  resolved_by?: {
    id?: string;
    name?: string;
    full_name?: string;
    email?: string;
  } | string;
  reporter?: ReportParty | string;
  reported_user?: ReportParty | string;
  reported?: ReportParty | string;
  reported_by?: ReportParty | string;
  rawItem?: unknown;
}

interface PendingReportDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: ReportItemDetail | { id: string; rawItem?: unknown } | null;
  onResolve?: () => void;
}

const ACTION_LABELS: Partial<Record<ReportModerationAction, string>> = {
  remove_post: "Reported post removed.",
  remove_comment: "Reported comment removed.",
  hide_post: "Reported post hidden.",
  warn_user: "Reported account warned.",
  suspend_user: "Reported account suspended.",
  block_user: "Reported account blocked.",
  send_warning: "Warning message sent.",
  ban_from_group: "User banned from group.",
  resolve: "Report resolved.",
  remove_content: "Reported content removed.",
};

type ConfirmTone = "danger" | "primary" | "neutral";

interface PendingConfirm {
  action: ReportModerationAction;
  title: string;
  description: string;
  note: string;
  confirmLabel: string;
  tone: ConfirmTone;
}

function ConfirmActionModal({
  confirm,
  isSubmitting,
  onCancel,
  onConfirm,
}: {
  confirm: PendingConfirm | null;
  isSubmitting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const isOpen = Boolean(confirm);
  const isDanger = confirm?.tone === "danger";
  const isPrimary = confirm?.tone === "primary";

  if (!mounted) return null;

  // Portal outside parent <dialog> so this modal can enter the browser top layer.
  return createPortal(
    <Modal
      isOpen={isOpen}
      onClose={isSubmitting ? undefined : onCancel}
      size="sm"
      showCloseButton={!isSubmitting}
    >
      {confirm && (
        <div className="font-sans text-left space-y-4 pt-1">
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                isDanger
                  ? "bg-red-50 text-red-600"
                  : isPrimary
                    ? "bg-emerald-50 text-primary"
                    : "bg-zinc-50 text-slate-700"
              }`}
            >
              <MdWarning className="w-5 h-5" />
            </div>
            <div className="min-w-0 pt-0.5">
              <h3 className="text-base font-bold text-slate-800">
                {confirm.title}
              </h3>
              <p className="text-xs text-[#6D6D6D] leading-relaxed mt-1.5">
                {confirm.description}
              </p>
            </div>
          </div>

          <div className="flex gap-3 pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onCancel}
              disabled={isSubmitting}
              className="flex-1 font-bold text-xs border-primary text-primary hover:bg-primary/5"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant={isDanger ? "danger" : "default"}
              size="sm"
              onClick={onConfirm}
              disabled={isSubmitting}
              className={`flex-1 font-bold text-xs ${
                !isDanger && !isPrimary
                  ? "bg-slate-800 hover:bg-slate-900 text-white"
                  : ""
              }`}
            >
              {isSubmitting ? "Applying..." : confirm.confirmLabel}
            </Button>
          </div>
        </div>
      )}
    </Modal>,
    document.body
  );
}

function PartyCard({
  title,
  name,
  email,
  phone,
  avatar,
  role,
  status,
  id,
  profileLink,
  accent = "default",
}: {
  title: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  avatar?: string | null;
  role?: string | null;
  status?: string | null;
  id?: string;
  profileLink?: string | null;
  accent?: "default" | "alert";
}) {
  const isAlert = accent === "alert";
  return (
    <div className="bg-white border border-border rounded-2xl p-4 space-y-3">
      <div className="flex items-center justify-between border-b border-border pb-2.5">
        <div
          className={`text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${
            isAlert ? "text-slate-800" : "text-primary"
          }`}
        >
          {isAlert ? (
            <MdOutlineReportProblem className="w-4 h-4" />
          ) : (
            <MdPerson className="w-4 h-4" />
          )}
          <span>{title}</span>
        </div>
        {role && (
          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-zinc-50 text-slate-700 border border-border">
            {role}
          </span>
        )}
      </div>

      <div className="flex items-start gap-3">
        <div className="relative w-11 h-11 rounded-full overflow-hidden border border-border shrink-0 bg-zinc-50">
          <Image
            src={avatar || "/default-avatar.svg"}
            alt={name}
            width={44}
            height={44}
            unoptimized
            className="object-cover w-full h-full"
          />
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-slate-900 truncate" title={name}>
              {name}
            </h4>
            {status && (
              <span className="text-[10px] font-semibold text-slate-600 bg-zinc-50 border border-border px-1.5 py-0.5 rounded shrink-0">
                {status}
              </span>
            )}
          </div>
          {email && (
            <div className="flex items-center gap-1.5 text-xs text-foreground truncate" title={email}>
              <MdEmail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{email}</span>
            </div>
          )}
          {phone && (
            <div className="flex items-center gap-1.5 text-xs text-foreground truncate">
              <MdPhone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{phone}</span>
            </div>
          )}
          {id && (
            <span className="font-mono text-[10px] text-foreground/60 block truncate">
              ID: {id}
            </span>
          )}
        </div>
      </div>

      {profileLink && (
        <div className="pt-2 border-t border-dashed border-border flex justify-end">
          <Link
            href={profileLink}
            target="_blank"
            className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
          >
            <span>View profile</span>
            <MdOpenInNew className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}

function ActionButton({
  label,
  icon,
  disabled,
  title,
  onClick,
  tone = "neutral",
}: {
  label: string;
  icon: React.ReactNode;
  disabled?: boolean;
  title?: string;
  onClick: () => void;
  tone?: "neutral" | "danger" | "primary";
}) {
  if (tone === "primary") {
    return (
      <Button
        type="button"
        variant="default"
        size="sm"
        disabled={disabled}
        title={title}
        onClick={onClick}
        className="text-xs font-bold flex items-center gap-1.5 px-5 h-9 bg-[#0da34c] hover:bg-[#0c9144] text-white border-transparent disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {icon}
        <span>{label}</span>
      </Button>
    );
  }

  const toneClass =
    tone === "danger"
      ? "text-red-700 border-red-200 hover:bg-red-50"
      : "text-slate-700 border-border hover:bg-zinc-50";

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={disabled}
      title={title}
      onClick={onClick}
      className={`text-xs font-bold flex items-center gap-1.5 px-3 h-9 disabled:opacity-40 disabled:cursor-not-allowed ${toneClass}`}
    >
      {icon}
      <span>{label}</span>
    </Button>
  );
}

function ReportDetailContent({
  report,
  onClose,
  onResolve,
}: {
  report: ReportItemDetail | { id: string; rawItem?: unknown };
  onClose: () => void;
  onResolve?: () => void;
}) {
  const [copiedId, setCopiedId] = React.useState(false);
  const [copiedTargetId, setCopiedTargetId] = React.useState(false);
  const [pendingConfirm, setPendingConfirm] =
    React.useState<PendingConfirm | null>(null);
  const queryClient = useQueryClient();
  const reportId = typeof report === "string" ? report : report?.id;

  const { data: detailResponse, isLoading, refetch } = useQuery({
    queryKey: ["reportDetail", reportId],
    queryFn: () => fetchReportDetails(reportId!),
    enabled: Boolean(reportId),
  });

  const moderateMutation = useMutation({
    mutationFn: ({
      action,
      note,
    }: {
      action: ReportModerationAction;
      note?: string;
    }) =>
      moderateDashboardReport(reportId!, {
        action,
        resolution_message: note,
        also_resolve: true,
      }),
    onSuccess: async (res, variables) => {
      if (!res.success) {
        toast.error(res.message || "Moderation action failed.");
        return;
      }
      toast.success(ACTION_LABELS[variables.action] || "Action applied.");
      setPendingConfirm(null);
      await queryClient.invalidateQueries({ queryKey: ["dashboardReports"] });
      await refetch();
      onClose();
    },
    onError: (err: any) => {
      toast.error(err?.message || "Something went wrong.");
    },
  });

  const fetchedData = detailResponse?.success
    ? (detailResponse?.data as { data?: ReportItemDetail })?.data ||
      (detailResponse?.data as ReportItemDetail)
    : null;

  const rawItem = (report as { rawItem?: ReportItemDetail })?.rawItem;
  const data = (fetchedData || rawItem || report) as ReportItemDetail;

  const reporterRaw = data.reporter || data.reported_by;
  const reporterObj: ReportParty | null =
    typeof reporterRaw === "object" && reporterRaw !== null ? reporterRaw : null;
  const reporterName =
    reporterObj?.full_name ||
    reporterObj?.name ||
    reporterObj?.email ||
    (typeof reporterRaw === "string" ? reporterRaw : "Unknown Reporter");
  const reporterEmail = reporterObj?.email || null;
  const reporterAvatar = reporterObj?.avatar || "/default-avatar.svg";
  const reporterRole = reporterObj?.role || "User";
  const reporterPhone = reporterObj?.phone || null;
  const reporterStatus = reporterObj?.status || "Active";
  const reporterId = reporterObj?.id;

  const reportedRaw = data.reported_user || data.reported;
  const reportedObj: ReportParty | null =
    typeof reportedRaw === "object" && reportedRaw !== null ? reportedRaw : null;
  const reportedName =
    reportedObj?.full_name ||
    reportedObj?.name ||
    reportedObj?.email ||
    (typeof reportedRaw === "string" ? reportedRaw : "Unknown Entity");
  const reportedEmail = reportedObj?.email || null;
  const reportedAvatar = reportedObj?.avatar || "/default-avatar.svg";
  const reportedRole =
    reportedObj?.role || (reportedName.toLowerCase().includes("coach") ? "Coach" : "User");
  const reportedPhone = reportedObj?.phone || null;
  const reportedStatus = reportedObj?.status || "Pending Review";
  const reportedId = reportedObj?.id;

  const targetSource = (
    data.target_source ||
    data.type ||
    data.report_type ||
    data.category ||
    "USER"
  ).toUpperCase();
  const targetId = data.target_id;
  const targetDetails = data.target_details;

  const detailsRecord =
    targetDetails && typeof targetDetails === "object"
      ? (targetDetails as Record<string, unknown>)
      : null;

  const linkedPostId =
    (typeof detailsRecord?.post_id === "string" && detailsRecord.post_id) ||
    (targetSource === "POST" && typeof detailsRecord?.id === "string"
      ? detailsRecord.id
      : null) ||
    (targetSource === "POST" && targetId ? String(targetId) : null) ||
    null;

  const linkedCommentId =
    (typeof detailsRecord?.comment_id === "string" && detailsRecord.comment_id) ||
    (targetSource === "COMMENT" && typeof detailsRecord?.id === "string"
      ? detailsRecord.id
      : null) ||
    (targetSource === "COMMENT" && targetId ? String(targetId) : null) ||
    null;

  const linkedGroupId =
    (typeof detailsRecord?.group_id === "string" && detailsRecord.group_id) ||
    (targetSource === "GROUP" && typeof detailsRecord?.id === "string"
      ? detailsRecord.id
      : null) ||
    (targetSource === "GROUP" && targetId ? String(targetId) : null) ||
    null;

  const canRemovePost = Boolean(linkedPostId);
  const canRemoveComment = Boolean(linkedCommentId);
  const canHidePost = Boolean(linkedPostId);
  const canModerateUser = Boolean(reportedId);
  const canBanFromGroup = Boolean(reportedId && linkedGroupId);

  const reason = data.reason || "General Violation";
  const details =
    data.details ||
    data.description ||
    "No specific incident details were submitted with this report.";
  const status = data.status || "Pending";
  const isResolved =
    status.toLowerCase() === "resolved" || status.toLowerCase() === "closed";
  const severity = data.severity || data.priority || "Medium";
  const sessionId =
    data.session_id ||
    (typeof data.session === "string"
      ? data.session
      : typeof data.session === "object" && data.session
        ? data.session.id || data.session.title
        : null);
  const flaggedMessage = data.flagged_content || data.message_content || data.content || null;

  const rawAttachments = data.attachments || data.screenshot || data.evidence_url;
  const attachmentsList: Array<{ url: string; label?: string }> = React.useMemo(() => {
    if (!rawAttachments) return [];
    if (Array.isArray(rawAttachments)) {
      return rawAttachments.map((att, idx) => {
        if (typeof att === "string") {
          return { url: att, label: `Attachment #${idx + 1}` };
        }
        return { url: att.url, label: att.name || `Attachment #${idx + 1}` };
      });
    }
    if (typeof rawAttachments === "string") {
      return [{ url: rawAttachments, label: "Evidence Attachment" }];
    }
    return [];
  }, [rawAttachments]);

  const resolutionNote = data.resolution_message || data.resolution_note || null;
  const actionTaken = data.action_taken || null;
  const resolvedAt = data.resolved_at || data.resolution_date || null;
  const resolvedBy =
    typeof data.resolved_by === "object" && data.resolved_by !== null
      ? data.resolved_by.full_name || data.resolved_by.name || data.resolved_by.email
      : typeof data.resolved_by === "string"
        ? data.resolved_by
        : null;

  const formatDate = (val?: string | null) => {
    if (!val) return "N/A";
    try {
      const d = new Date(val);
      if (isNaN(d.getTime())) return String(val);
      return d.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return String(val);
    }
  };

  const handleCopyId = () => {
    if (data.id) {
      navigator.clipboard.writeText(data.id);
      setCopiedId(true);
      toast.success(`Copied Report ID: ${data.id}`);
      setTimeout(() => setCopiedId(false), 2000);
    }
  };

  const handleCopyTargetId = () => {
    if (targetId) {
      navigator.clipboard.writeText(targetId);
      setCopiedTargetId(true);
      toast.success(`Copied Target ID: ${targetId}`);
      setTimeout(() => setCopiedTargetId(false), 2000);
    }
  };

  const getProfileLink = (id?: string, role?: string) => {
    if (!id) return null;
    if (role?.toLowerCase() === "coach") return `/dashboard/coaches/${id}`;
    return `/dashboard/users/${id}`;
  };

  const reporterLink = getProfileLink(reporterId, reporterRole);
  const reportedLink = getProfileLink(reportedId, reportedRole);

  const targetLabel =
    targetSource === "POST"
      ? "Post"
      : targetSource === "COMMENT"
        ? "Comment"
        : targetSource === "COACH"
          ? "Coach"
          : targetSource === "GROUP"
            ? "Group"
            : "User";

  const TargetIcon =
    targetSource === "POST"
      ? MdArticle
      : targetSource === "COMMENT"
        ? MdChatBubbleOutline
        : targetSource === "GROUP"
          ? MdGroups
          : MdPerson;

  const requestAction = (payload: PendingConfirm) => {
    setPendingConfirm(payload);
  };

  const handleConfirmAction = () => {
    if (!pendingConfirm || moderateMutation.isPending) return;
    moderateMutation.mutate({
      action: pendingConfirm.action,
      note: pendingConfirm.note,
    });
  };

  if (isLoading && !fetchedData) {
    return (
      <div className="py-16 text-center text-sm font-medium text-primary flex flex-col items-center justify-center gap-2">
        <div className="w-7 h-7 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <span>Loading report details...</span>
      </div>
    );
  }

  const postTarget =
    targetDetails && "caption" in targetDetails ? (targetDetails as PostTargetDetails) : null;
  const commentTarget =
    targetDetails && "content" in targetDetails && !("caption" in targetDetails)
      ? (targetDetails as CommentTargetDetails)
      : null;
  const profileTarget =
    targetDetails && "bio" in targetDetails ? (targetDetails as ProfileTargetDetails) : null;
  const groupTarget =
    targetDetails && "privacy" in targetDetails ? (targetDetails as GroupTargetDetails) : null;

  const busy = moderateMutation.isPending;

  return (
    <>
    <div className="space-y-5 text-left font-sans text-slate-800">
      {/* Header */}
      <div className="p-3.5 bg-zinc-50 border border-border rounded-2xl flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[11px] font-bold uppercase tracking-wider text-foreground">
            Case ID
          </span>
          <span className="font-mono text-xs font-bold text-slate-900 bg-white px-2.5 py-1 rounded-lg border border-border inline-flex items-center gap-1.5">
            {data.id || reportId}
            <button
              type="button"
              onClick={handleCopyId}
              className="text-foreground hover:text-primary transition-colors"
              title="Copy Report ID"
            >
              {copiedId ? (
                <MdCheck className="w-3.5 h-3.5 text-primary" />
              ) : (
                <MdContentCopy className="w-3.5 h-3.5" />
              )}
            </button>
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border border-border bg-white text-slate-700">
            <TargetIcon className="w-4 h-4 text-primary" />
            {targetLabel} report
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border border-border bg-white text-slate-700">
            <MdFlag className="w-3.5 h-3.5 text-primary" />
            {severity}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
              isResolved
                ? "bg-emerald-50 text-primary border-emerald-200"
                : "bg-zinc-50 text-slate-700 border-border"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isResolved ? "bg-primary" : "bg-slate-400"
              }`}
            />
            {status}
          </span>
        </div>
      </div>

      {(targetSource === "POST" || targetSource === "COMMENT") &&
        !postTarget &&
        !commentTarget && (
          <div className="p-3.5 bg-zinc-50 border border-border rounded-xl text-xs text-slate-700">
            Linked {targetSource.toLowerCase()} content is unavailable
            {targetId ? ` (id: ${targetId})` : ""}. It may already be deleted.
          </div>
        )}

      {/* Reported content */}
      {(targetSource === "POST" || postTarget) && (
        <div className="p-4 bg-white border border-border rounded-2xl space-y-3">
          <div className="flex items-center justify-between border-b border-border pb-2.5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-zinc-50 border border-border text-primary flex items-center justify-center">
                <MdArticle className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-900 block">Reported post</span>
                <span className="text-[10px] text-foreground">
                  ID: {targetId || postTarget?.id || "N/A"}
                </span>
              </div>
            </div>
            {targetId && (
              <button
                type="button"
                onClick={handleCopyTargetId}
                className="text-[11px] font-bold text-primary hover:underline inline-flex items-center gap-1"
              >
                {copiedTargetId ? (
                  <MdCheck className="w-3.5 h-3.5" />
                ) : (
                  <MdContentCopy className="w-3.5 h-3.5" />
                )}
                Copy ID
              </button>
            )}
          </div>

          <div className="p-3.5 bg-zinc-50 border border-border rounded-xl text-xs text-slate-800 leading-relaxed">
            {postTarget
              ? postTarget.caption?.trim()
                ? postTarget.caption
                : postTarget.media && postTarget.media.length > 0
                  ? "(Media post — no text caption)"
                  : "(Empty post)"
              : flaggedMessage || "The reported post is no longer available."}
          </div>

          {postTarget?.media && postTarget.media.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {postTarget.media.map((med) => (
                <div
                  key={med.id}
                  className="relative rounded-xl overflow-hidden border border-border bg-zinc-50 group"
                >
                  {med.file ? (
                    med.media_type?.toLowerCase().includes("video") ? (
                      <video src={med.file} controls className="w-full h-28 object-cover" />
                    ) : (
                      <a
                        href={med.file}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block relative w-full h-28"
                      >
                        <Image
                          src={med.file}
                          alt="Post media"
                          fill
                          unoptimized
                          className="object-cover group-hover:scale-105 transition-transform duration-200"
                        />
                      </a>
                    )
                  ) : (
                    <div className="h-24 flex items-center justify-center text-xs text-foreground">
                      No preview
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {postTarget && (
            <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-600 font-semibold">
              <span className="flex items-center gap-1">
                <MdFavoriteBorder className="w-3.5 h-3.5" />
                {postTarget.like_count ?? 0} likes
              </span>
              <span className="flex items-center gap-1">
                <MdModeComment className="w-3.5 h-3.5" />
                {postTarget.comment_count ?? 0} comments
              </span>
              {postTarget.visibility && (
                <span className="flex items-center gap-1 capitalize">
                  <MdVisibility className="w-3.5 h-3.5" />
                  {postTarget.visibility}
                </span>
              )}
              {postTarget.created_at && (
                <span className="font-normal text-foreground">
                  {formatDate(postTarget.created_at)}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {(targetSource === "COMMENT" || commentTarget) && (
        <div className="p-4 bg-white border border-border rounded-2xl space-y-3">
          <div className="flex items-center justify-between border-b border-border pb-2.5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-zinc-50 border border-border text-primary flex items-center justify-center">
                <MdChatBubbleOutline className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-900 block">Reported comment</span>
                <span className="text-[10px] text-foreground">
                  ID: {targetId || commentTarget?.id || "N/A"}
                </span>
              </div>
            </div>
            {targetId && (
              <button
                type="button"
                onClick={handleCopyTargetId}
                className="text-[11px] font-bold text-primary hover:underline inline-flex items-center gap-1"
              >
                {copiedTargetId ? (
                  <MdCheck className="w-3.5 h-3.5" />
                ) : (
                  <MdContentCopy className="w-3.5 h-3.5" />
                )}
                Copy ID
              </button>
            )}
          </div>

          <div className="p-3.5 bg-zinc-50 border border-border rounded-xl text-xs text-slate-900 leading-relaxed font-medium">
            {commentTarget
              ? commentTarget.content?.trim()
                ? `\u201c${commentTarget.content}\u201d`
                : "(Empty comment)"
              : flaggedMessage || "The reported comment is no longer available."}
          </div>

          {commentTarget?.post_caption && (
            <div className="p-2.5 bg-zinc-50 border border-border rounded-xl text-[11px] text-slate-700">
              <span className="font-bold block text-slate-800 mb-0.5">Parent post</span>
              <p className="italic">&ldquo;{commentTarget.post_caption}&rdquo;</p>
              {commentTarget.post_id && (
                <span className="font-mono text-[10px] text-foreground mt-1 block">
                  Post ID: {commentTarget.post_id}
                </span>
              )}
            </div>
          )}

          {commentTarget && (
            <div className="flex items-center justify-between text-[11px] text-slate-600">
              <span>
                Author:{" "}
                <strong>
                  {commentTarget.is_anonymous
                    ? "Anonymous"
                    : commentTarget.author?.name || "User"}
                </strong>
              </span>
              {commentTarget.created_at && (
                <span className="text-foreground">{formatDate(commentTarget.created_at)}</span>
              )}
            </div>
          )}
        </div>
      )}

      {groupTarget && (
        <div className="p-4 bg-white border border-border rounded-2xl space-y-2">
          <div className="flex items-center justify-between border-b border-border pb-2">
            <div className="flex items-center gap-2">
              <MdGroups className="w-5 h-5 text-primary" />
              <span className="text-xs font-bold text-slate-900">{groupTarget.name}</span>
            </div>
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-zinc-50 border border-border text-slate-700">
              {groupTarget.privacy}
            </span>
          </div>
          {groupTarget.description && (
            <p className="text-xs text-slate-700">{groupTarget.description}</p>
          )}
          <span className="text-[11px] text-foreground block">
            {groupTarget.member_count ?? 0} members
          </span>
        </div>
      )}

      {/* Parties */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <PartyCard
          title="Reporter"
          name={reporterName}
          email={reporterEmail}
          phone={reporterPhone}
          avatar={reporterAvatar}
          role={reporterRole}
          status={reporterStatus}
          id={reporterId}
          profileLink={reporterLink}
        />
        <PartyCard
          title="Reported"
          name={reportedName}
          email={reportedEmail}
          phone={reportedPhone}
          avatar={reportedAvatar}
          role={reportedRole}
          status={reportedStatus}
          id={reportedId}
          profileLink={reportedLink}
          accent="alert"
        />
      </div>

      {profileTarget && (profileTarget.bio || profileTarget.specialty) && (
        <div className="p-3 bg-zinc-50 border border-border rounded-xl text-[11px] text-slate-700 space-y-1">
          {profileTarget.specialty && (
            <p>
              <strong className="font-bold">Specialty:</strong> {profileTarget.specialty}
            </p>
          )}
          {profileTarget.bio && (
            <p className="line-clamp-2 italic">&ldquo;{profileTarget.bio}&rdquo;</p>
          )}
        </div>
      )}

      {/* Meta */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="p-3 bg-zinc-50 border border-border rounded-xl">
          <span className="text-[10px] uppercase font-bold text-foreground block mb-0.5">
            Reason
          </span>
          <span className="font-bold text-slate-800">{reason}</span>
        </div>
        <div className="p-3 bg-zinc-50 border border-border rounded-xl">
          <span className="text-[10px] uppercase font-bold text-foreground block mb-0.5">
            Filed on
          </span>
          <div className="flex items-center gap-1 text-slate-800 font-semibold text-[11px] mt-0.5">
            <MdOutlineCalendarToday className="w-3.5 h-3.5 text-slate-400" />
            <span>{formatDate(data.created_at || data.date)}</span>
          </div>
        </div>
        <div className="p-3 bg-zinc-50 border border-border rounded-xl">
          <span className="text-[10px] uppercase font-bold text-foreground block mb-0.5">
            Updated
          </span>
          <div className="flex items-center gap-1 text-slate-800 font-semibold text-[11px] mt-0.5">
            <MdAccessTime className="w-3.5 h-3.5 text-slate-400" />
            <span>{formatDate(data.updated_at || data.created_at || data.date)}</span>
          </div>
        </div>
        <div className="p-3 bg-zinc-50 border border-border rounded-xl">
          <span className="text-[10px] uppercase font-bold text-foreground block mb-0.5">
            Target
          </span>
          <span className="font-mono text-[11px] font-bold text-slate-800 truncate block">
            {sessionId
              ? `Session: ${sessionId}`
              : `${targetSource}:${targetId ? `${targetId.slice(0, 8)}…` : "Profile"}`}
          </span>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-slate-800">Reporter statement</label>
        <div className="bg-zinc-50 border border-border rounded-2xl p-4 text-xs text-slate-800 leading-relaxed whitespace-pre-wrap">
          {details}
        </div>
      </div>

      {flaggedMessage && targetSource !== "POST" && targetSource !== "COMMENT" && (
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <MdOutlineReportProblem className="w-4 h-4 text-primary" />
            Flagged content
          </label>
          <div className="bg-zinc-50 border border-border rounded-2xl p-4 text-xs text-slate-800 leading-relaxed whitespace-pre-wrap">
            &ldquo;{flaggedMessage}&rdquo;
          </div>
        </div>
      )}

      {attachmentsList.length > 0 && (
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <MdAttachFile className="w-4 h-4 text-slate-500" />
            Evidence ({attachmentsList.length})
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {attachmentsList.map((att, idx) => (
              <a
                key={idx}
                href={att.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 bg-white border border-border rounded-xl hover:bg-zinc-50 transition-colors flex items-center justify-between text-xs text-slate-800 group"
              >
                <div className="flex items-center gap-2 truncate">
                  <MdAttachFile className="w-4 h-4 text-primary shrink-0" />
                  <span className="font-semibold truncate">{att.label}</span>
                </div>
                <MdOpenInNew className="w-3.5 h-3.5 text-foreground group-hover:text-primary shrink-0 ml-2" />
              </a>
            ))}
          </div>
        </div>
      )}

      {isResolved ? (
        <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-2xl space-y-3">
          <div className="flex items-center justify-between border-b border-emerald-200 pb-2">
            <div className="flex items-center gap-2">
              <MdCheckCircleOutline className="w-5 h-5 text-primary" />
              <span className="text-sm font-bold text-slate-900">Resolution</span>
            </div>
            {resolvedAt && (
              <span className="text-[11px] font-semibold text-slate-600">
                {formatDate(resolvedAt)}
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {resolvedBy && (
              <div>
                <span className="text-foreground text-[10px] uppercase font-bold block">
                  Moderated by
                </span>
                <span className="font-bold text-slate-900">{resolvedBy}</span>
              </div>
            )}
            {actionTaken && (
              <div>
                <span className="text-foreground text-[10px] uppercase font-bold block">
                  Action
                </span>
                <span className="font-bold text-slate-900">{actionTaken}</span>
              </div>
            )}
          </div>
          {resolutionNote && (
            <div className="pt-2 border-t border-emerald-200">
              <span className="text-[10px] uppercase font-bold text-slate-600 block mb-1">
                Notes
              </span>
              <p className="text-xs text-slate-800 leading-relaxed whitespace-pre-wrap">
                {resolutionNote}
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="p-3.5 bg-zinc-50 border border-border rounded-xl flex items-center gap-2 text-xs text-slate-700">
          <MdFlag className="w-4 h-4 text-primary" />
          <span className="font-medium">Pending moderator action</span>
        </div>
      )}

      {/* Actions */}
      <div className="pt-3 border-t border-border sticky bottom-0 bg-white z-10 space-y-3">
        {!isResolved && (
          <>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-foreground mb-2">
                Content
              </p>
              <div className="flex flex-wrap gap-2">
                <ActionButton
                  label="Remove Post"
                  icon={<MdDeleteOutline className="w-4 h-4" />}
                  disabled={busy || !canRemovePost}
                  title={
                    canRemovePost
                      ? `Remove post ${linkedPostId}`
                      : "No post id linked"
                  }
                  tone="danger"
                  onClick={() =>
                    requestAction({
                      action: "remove_post",
                      title: "Remove post?",
                      description:
                        "This will permanently delete the reported post and mark the report as resolved.",
                      note: "Removed reported post from dashboard moderation.",
                      confirmLabel: "Remove Post",
                      tone: "danger",
                    })
                  }
                />
                <ActionButton
                  label="Remove Comment"
                  icon={<MdDeleteOutline className="w-4 h-4" />}
                  disabled={busy || !canRemoveComment}
                  title={
                    canRemoveComment
                      ? `Remove comment ${linkedCommentId}`
                      : "No comment id linked"
                  }
                  tone="danger"
                  onClick={() =>
                    requestAction({
                      action: "remove_comment",
                      title: "Remove comment?",
                      description:
                        "This will permanently delete the reported comment and mark the report as resolved.",
                      note: "Removed reported comment from dashboard moderation.",
                      confirmLabel: "Remove Comment",
                      tone: "danger",
                    })
                  }
                />
                <ActionButton
                  label="Hide Post"
                  icon={<MdVisibilityOff className="w-4 h-4" />}
                  disabled={busy || !canHidePost}
                  title={
                    canHidePost ? `Hide post ${linkedPostId}` : "No post id linked"
                  }
                  onClick={() =>
                    requestAction({
                      action: "hide_post",
                      title: "Hide post?",
                      description:
                        "This will set the post visibility to private and mark the report as resolved.",
                      note: "Hid reported post (set to private).",
                      confirmLabel: "Hide Post",
                      tone: "neutral",
                    })
                  }
                />
              </div>
            </div>

            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-foreground mb-2">
                Account
              </p>
              <div className="flex flex-wrap gap-2">
                <ActionButton
                  label="Warn"
                  icon={<MdWarningAmber className="w-4 h-4" />}
                  disabled={busy || !canModerateUser}
                  title={
                    canModerateUser
                      ? "Flag account and send warning email"
                      : "No reported user"
                  }
                  onClick={() =>
                    requestAction({
                      action: "warn_user",
                      title: "Warn user?",
                      description:
                        "This will flag the account, send a warning email/notification, and mark the report as resolved.",
                      note: "Warned reported account from dashboard moderation.",
                      confirmLabel: "Warn User",
                      tone: "neutral",
                    })
                  }
                />
                <ActionButton
                  label="Suspend"
                  icon={<MdPauseCircleOutline className="w-4 h-4" />}
                  disabled={busy || !canModerateUser}
                  title={canModerateUser ? "Suspend account" : "No reported user"}
                  onClick={() =>
                    requestAction({
                      action: "suspend_user",
                      title: "Suspend account?",
                      description:
                        "This will temporarily suspend the reported account and mark the report as resolved.",
                      note: "Suspended reported account from dashboard moderation.",
                      confirmLabel: "Suspend",
                      tone: "neutral",
                    })
                  }
                />
                <ActionButton
                  label="Block"
                  icon={<MdBlock className="w-4 h-4" />}
                  disabled={busy || !canModerateUser}
                  title={canModerateUser ? "Block account" : "No reported user"}
                  tone="danger"
                  onClick={() =>
                    requestAction({
                      action: "block_user",
                      title: "Block account?",
                      description:
                        "This will block the reported account and mark the report as resolved.",
                      note: "Blocked reported account from dashboard moderation.",
                      confirmLabel: "Block User",
                      tone: "danger",
                    })
                  }
                />
                <ActionButton
                  label="Ban from Group"
                  icon={<MdPersonOff className="w-4 h-4" />}
                  disabled={busy || !canBanFromGroup}
                  title={
                    canBanFromGroup
                      ? `Ban from group ${linkedGroupId}`
                      : "Only for group-linked reports"
                  }
                  onClick={() =>
                    requestAction({
                      action: "ban_from_group",
                      title: "Ban from group?",
                      description:
                        "This will remove the user from the linked group and mark the report as resolved.",
                      note: "Banned reported user from linked group.",
                      confirmLabel: "Ban User",
                      tone: "neutral",
                    })
                  }
                />
              </div>
            </div>
          </>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="text-xs font-bold px-4"
          >
            Close
          </Button>

          {!isResolved && (
            <ActionButton
              label="Resolve Report"
              icon={<MdCheckCircleOutline className="w-4 h-4" />}
              disabled={busy}
              tone="primary"
              onClick={() => {
                if (onResolve) {
                  onClose();
                  onResolve();
                  return;
                }
                requestAction({
                  action: "resolve",
                  title: "Resolve report?",
                  description:
                    "Mark this report as resolved without applying a content or account action.",
                  note: "Report resolved by admin.",
                  confirmLabel: "Resolve",
                  tone: "primary",
                });
              }}
            />
          )}
        </div>
      </div>

    </div>

    <ConfirmActionModal
      confirm={pendingConfirm}
      isSubmitting={busy}
      onCancel={() => {
        if (busy) return;
        setPendingConfirm(null);
      }}
      onConfirm={handleConfirmAction}
    />
    </>
  );
}

export default function PendingReportDetailModal({
  isOpen,
  onClose,
  report,
  onResolve,
}: PendingReportDetailModalProps) {
  if (!isOpen || !report) return null;

  const isResolved =
    (report as ReportItemDetail).status?.toLowerCase() === "resolved" ||
    (report as ReportItemDetail).status?.toLowerCase() === "closed";

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isResolved ? "Resolved Report" : "Pending Report"}
      size="xl"
    >
      <ReportDetailContent
        key={(report as { id?: string })?.id || "detail"}
        report={report}
        onClose={onClose}
        onResolve={onResolve}
      />
    </Modal>
  );
}
