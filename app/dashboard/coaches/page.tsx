"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CoachDetailProfile } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchCoachStats, fetchDashboardCoaches, updateCoachStatus } from "@/services/coach.service";
import { toast } from "sonner";
import StatCard from "@/components/ui/dashboardCard";
import CoachTable from "@/components/coaches/CoachTable";
import CoachInfoManager from "@/components/coaches/CoachInfoManager";

export default function CoachManagementPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  // Fetch coach stats API
  const { data: coachStatsResponse } = useQuery({
    queryKey: ["coachStats"],
    queryFn: () => fetchCoachStats(),
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

  const statsData = coachStatsResponse?.data;


  // Tab states
  const [activeTab, setActiveTab] = React.useState<"all" | "info">("all");

  // All Coaches states
  const [page, setPage] = React.useState(1);
  const [pageSize] = React.useState(10);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("All Coaches");

  // Fetch coach performance table data API
  const {
    data: coachesPerformanceResponse,
    isLoading: loadingCoaches,
    isFetching: isFetchingCoaches,
    refetch: loadCoaches,
  } = useQuery({
    queryKey: ["coachesPerformance", page, pageSize, statusFilter, searchQuery],
    queryFn: async () => {
      const res = await fetchDashboardCoaches({
        page,
        page_size: pageSize,
        search: searchQuery || undefined,
        status: statusFilter !== "All Coaches" ? statusFilter : undefined,
      });
      if (res.success && res.data) {
        // DRF paginated response or list
        const results = Array.isArray(res.data) ? res.data : res.data.results || [];
        const count = Array.isArray(res.data) ? res.data.length : res.data.count ?? results.length;
        return { results, count };
      }
      return { results: [], count: 0 };
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
    enabled: activeTab === "all",
  });

  const coaches: CoachDetailProfile[] = coachesPerformanceResponse?.results || [];
  const totalCount: number = coachesPerformanceResponse?.count || 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  // Confirmation actions
  const [confirmingCoach, setConfirmingCoach] = React.useState<CoachDetailProfile | null>(null);
  const [pendingAction, setPendingAction] = React.useState<"approve" | "reject" | "block" | null>(null);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [rejectReasonText, setRejectReasonText] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // Modal actions
  const initiateAction = (e: React.MouseEvent, coach: CoachDetailProfile, action: "approve" | "reject" | "block") => {
    e.stopPropagation();
    setConfirmingCoach(coach);
    setPendingAction(action);
    setRejectReasonText("");
    setIsModalOpen(true);
  };

  const handleCancelModal = () => {
    setIsModalOpen(false);
    setConfirmingCoach(null);
    setPendingAction(null);
  };

  const handleConfirmModal = async () => {
    if (!confirmingCoach || !pendingAction) return;
    setIsSubmitting(true);

    let targetStatus = "approved";
    if (pendingAction === "reject") targetStatus = "rejected";
    if (pendingAction === "block") targetStatus = "blocked";

    try {
      const res = await updateCoachStatus(confirmingCoach.id, targetStatus);
      if (res.success) {
        toast.success(res?.data?.message || "Coach status updated successfully");
        await queryClient.invalidateQueries({
          queryKey: ["coachesPerformance"],
          refetchType: "all",
        });
        await queryClient.invalidateQueries({
          queryKey: ["dashboardCoaches"],
          refetchType: "all",
        });
        await queryClient.invalidateQueries({
          queryKey: ["coachStats"],
          refetchType: "all",
        });
      } else {
        toast.error(res.message);
      }
    } catch (err) {
      console.error("Error updating status:", err);
      toast.error("Failed to update coach status");
    } finally {
      setIsSubmitting(false);
      setIsModalOpen(false);
      setConfirmingCoach(null);
      setPendingAction(null);
    }
  };

  return (
    <div className="space-y-6 font-sans animate-in fade-in duration-300">
      {/* 4-Card Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Coaches"
          value={statsData?.total_users || "0"}
          valueColor="text-[#b08b5c] font-bold"
        />
        <StatCard
          title="Active Coaches"
          value={statsData?.active_today ?? "0"}
          valueColor="text-[#0da34c] font-bold"
        />
        <StatCard
          title="Suspended Coaches"
          value={statsData?.blocked ?? "0"}
          valueColor="text-red-500 font-bold"
        />
        <StatCard
          title="Pending Approval"
          value={statsData?.flagged ?? "0"}
          valueColor="text-amber-600 font-bold"
        />
      </div>

      {/* Main Tab Navigation Subheader */}
      <div className="flex border-b border-border/80 gap-6">
        <button
          onClick={() => setActiveTab("all")}
          className={`
            pb-3 text-[15px] font-bold transition-all border-b-2 cursor-pointer
            ${activeTab === "all" ? "text-[#0da34c] border-[#0da34c]" : "text-[#6D6D6D]/85 border-transparent hover:text-[#585858]"}
          `}
        >
          All Coaches
        </button>
        <button
          onClick={() => setActiveTab("info")}
          className={`
            pb-3 text-[15px] font-bold transition-all border-b-2 cursor-pointer
            ${activeTab === "info" ? "text-[#0da34c] border-[#0da34c]" : "text-[#6D6D6D]/85 border-transparent hover:text-[#585858]"}
          `}
        >
          Coache info
        </button>
      </div>

      {/* Tab Content Rendering */}
      {activeTab === "all" ? (
        <CoachTable
          coaches={coaches}
          loading={loadingCoaches}
          isFetching={isFetchingCoaches}
          searchQuery={searchQuery}
          onSearchChange={(query) => {
            setSearchQuery(query);
            setPage(1);
          }}
          statusFilter={statusFilter}
          onStatusFilterChange={(filter) => {
            setStatusFilter(filter);
            setPage(1);
          }}
          page={page}
          pageSize={pageSize}
          totalCount={totalCount}
          totalPages={totalPages}
          onPageChange={setPage}
          onInitiateAction={initiateAction}
        />
      ) : (
        <CoachInfoManager activeTab={activeTab} />
      )}

      {/* Rejection / Action Dialog Modal */}
      <Modal isOpen={isModalOpen} onClose={handleCancelModal} size="md">
        <div className="flex flex-col text-left py-2 font-sans space-y-4">
          {pendingAction === "reject" ? (
            <>
              <h3 className="text-[20px] font-bold text-slate-800 tracking-tight leading-snug">
                Reject Coach Application
              </h3>
              <p className="text-[14px] text-[#6D6D6D] leading-relaxed">
                Please provide a reason for rejecting {confirmingCoach?.name}&apos;s application. This message will be sent directly to them.
              </p>

              <div className="space-y-1.5 pt-1">
                <label className="text-xs font-bold text-[#6D6D6D]">Message to coach</label>
                <textarea
                  placeholder="Write here....."
                  rows={6}
                  value={rejectReasonText}
                  onChange={(e) => setRejectReasonText(e.target.value)}
                  className="w-full bg-[#f8faf8] resize-none border border-border rounded-xl px-4 py-3 text-[14px] text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all placeholder:text-foreground/45"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <Button
                  variant="outline"
                  onClick={handleCancelModal}
                  disabled={isSubmitting}
                  className="px-5 text-sm h-10 border-border text-[#6D6D6D] hover:bg-zinc-50 cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleConfirmModal}
                  disabled={isSubmitting}
                  className="px-6 text-sm h-10 bg-[#0da34c] hover:bg-[#0da34c]/95 text-white shadow-sm font-semibold cursor-pointer"
                >
                  {isSubmitting ? "Submitting..." : "Submit"}
                </Button>
              </div>
            </>
          ) : (
            <>
              <h3 className="text-[20px] font-bold text-slate-800 tracking-tight leading-snug">
                {pendingAction === "approve" ? "Approve Coach Application" : "Suspend Coach Account"}
              </h3>
              <p className="text-[14px] text-[#6D6D6D] leading-relaxed">
                {pendingAction === "approve"
                  ? `Are you sure you want to approve ${confirmingCoach?.name}'s application? They will gain access to host paid sessions.`
                  : `Are you sure you want to block or suspend ${confirmingCoach?.name}'s account? They will not be able to accept bookings.`}
              </p>
              <div className="flex justify-end gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={handleCancelModal}
                  disabled={isSubmitting}
                  className="px-5 text-sm h-10 border-border text-[#6D6D6D] hover:bg-zinc-50 cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleConfirmModal}
                  disabled={isSubmitting}
                  className="px-6 text-sm h-10 bg-[#0da34c] hover:bg-[#0da34c]/95 text-white shadow-sm font-semibold cursor-pointer"
                >
                  {isSubmitting ? "Processing..." : "Yes, Confirm"}
                </Button>
              </div>
            </>
          )}
        </div>
      </Modal>
    </div>
  );
}
