"use client";

import * as React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { MdCalendarToday } from "react-icons/md";
import PayoutStatsCards from "./components/PayoutStatsCards";
import PaymentsTable from "./components/PaymentsTable";
import PayoutsTable from "./components/PayoutsTable";
import DateRangeModal from "./components/DateRangeModal";
import RejectPayoutModal from "./components/RejectPayoutModal";
import { fetchDashboardPayments, fetchDashboardPayouts, approveDashboardPayout, rejectDashboardPayout, updatePaymentStatus } from "@/services/paymentsAndPayouts.service";

export default function PaymentAndPayoutPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = React.useState<"Payments" | "Payouts">("Payments");
  const [paymentSubTab, setPaymentSubTab] = React.useState<string>("All Transactions");
  const [paymentSearch, setPaymentSearch] = React.useState<string>("");
  const [payoutSubTab, setPayoutSubTab] = React.useState<string>("All Payouts");
  const [payoutSearch, setPayoutSearch] = React.useState<string>("");

  // Reject Modal state
  const [isRejectModalOpen, setIsRejectModalOpen] = React.useState(false);
  const [rejectingPayoutId, setRejectingPayoutId] = React.useState<string | null>(null);

  // Mutation for updating payment status (e.g. CANCELED_BY_STRIPE)
  const updatePaymentStatusMutation = useMutation({
    mutationFn: ({ paymentId, status }: { paymentId: string; status: string }) =>
      updatePaymentStatus(paymentId, status),
    onSuccess: (res) => {
      if (res.success) {
        toast.success("Payment status updated successfully!");
        queryClient.invalidateQueries({ queryKey: ["dashboardPayments"] });
      } else {
        toast.error(res.message || "Failed to update payment status");
      }
    },
    onError: (error: any) => {
      toast.error(error?.message || "An error occurred while updating payment status");
    },
  });

  const handlePaymentAction = (id: string, action: string) => {
    updatePaymentStatusMutation.mutate({ paymentId: id, status: action });
  };

  // Mutation for approving payout
  const approvePayoutMutation = useMutation({
    mutationFn: (payoutId: string) => approveDashboardPayout(payoutId),
    onSuccess: (res) => {
      if (res.success) {
        toast.success("Payout request approved successfully!");
        queryClient.invalidateQueries({ queryKey: ["dashboardPayouts"] });
      } else {
        toast.error(res.message || "Failed to approve payout request");
      }
    },
    onError: (error: any) => {
      toast.error(error?.message || "An error occurred while approving payout");
    },
  });

  // Mutation for rejecting payout with rejection_reason payload
  const rejectPayoutMutation = useMutation({
    mutationFn: ({ payoutId, reason }: { payoutId: string; reason: string }) =>
      rejectDashboardPayout(payoutId, reason),
    onSuccess: (res) => {
      if (res.success) {
        toast.success("Payout request rejected successfully!");
        setIsRejectModalOpen(false);
        setRejectingPayoutId(null);
        queryClient.invalidateQueries({ queryKey: ["dashboardPayouts"] });
      } else {
        toast.error(res.message || "Failed to reject payout request");
      }
    },
    onError: (error: any) => {
      toast.error(error?.message || "An error occurred while rejecting payout");
    },
  });

  const handleUpdatePayoutStatus = (id: string, status: string) => {
    if (status === "Completed" || status === "Approved" || status === "Accept") {
      approvePayoutMutation.mutate(id);
    } else if (status === "Rejected" || status === "Reject") {
      setRejectingPayoutId(id);
      setIsRejectModalOpen(true);
    }
  };

  const handleConfirmReject = (reason: string) => {
    if (rejectingPayoutId) {
      rejectPayoutMutation.mutate({ payoutId: rejectingPayoutId, reason });
    }
  };

  // Calendar date range state
  const [isCalendarOpen, setIsCalendarOpen] = React.useState(false);
  const [startDate, setStartDate] = React.useState<Date | null>(null);
  const [endDate, setEndDate] = React.useState<Date | null>(null);
  const [selectedRangeText, setSelectedRangeText] = React.useState("Select Date Range");

  // Format date helper (YYYY-MM-DD)
  const formatDateForApi = (d: Date | null) => {
    if (!d) return undefined;
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const startDateParam = formatDateForApi(startDate);
  const endDateParam = formatDateForApi(endDate);

  // Compute status parameter for payments API request
  const paymentStatusParam = React.useMemo(() => {
    if (paymentSubTab === "Succeeded") return "SUCCEEDED";
    if (paymentSubTab === "Pending") return "PENDING";
    if (paymentSubTab === "Failed") return "FAILED";
    return undefined;
  }, [paymentSubTab]);

  // Compute status parameter for payouts API request
  const payoutStatusParam = React.useMemo(() => {
    if (payoutSubTab === "Pending") return "PENDING";
    if (payoutSubTab === "Approved") return "APPROVED";
    if (payoutSubTab === "Rejected") return "REJECTED";
    if (payoutSubTab === "Failed") return "FAILED";
    return undefined;
  }, [payoutSubTab]);

  // TanStack Query call for fetching dashboard payments
  const { data: dashboardPaymentsResponse, isLoading: isPaymentsLoading } = useQuery({
    queryKey: ["dashboardPayments", paymentStatusParam, paymentSearch, startDateParam, endDateParam],
    queryFn: () =>
      fetchDashboardPayments({
        status: paymentStatusParam,
        search: paymentSearch.trim() || undefined,
        start_date: startDateParam,
        end_date: endDateParam,
      }),
  });

  // TanStack Query call for fetching dashboard payouts
  const { data: dashboardPayoutsResponse, isLoading: isPayoutsLoading } = useQuery({
    queryKey: ["dashboardPayouts", payoutStatusParam, payoutSearch, startDateParam, endDateParam],
    queryFn: () =>
      fetchDashboardPayouts({
        status: payoutStatusParam,
        search: payoutSearch.trim() || undefined,
        start_date: startDateParam,
        end_date: endDateParam,
      }),
    enabled: activeTab === "Payouts",
  });
  console.log(dashboardPayoutsResponse, "dashboardPay outsResponse")
  return (
    <div className="space-y-6 font-sans animate-in fade-in duration-300">
      {/* Header & Controls Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">


        <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
          {/* Calendar Date Picker Trigger Button */}
          <button
            type="button"
            onClick={() => setIsCalendarOpen(true)}
            className="flex items-center gap-2 bg-[#e8f5e9] border border-[#c8e6c9] hover:bg-[#c8e6c9]/50 rounded-2xl px-4 py-2 text-xs font-semibold text-[#0da34c] transition-all cursor-pointer h-10 shrink-0"
          >
            <MdCalendarToday className="w-4 h-4 text-[#0da34c]" />
            <span>{selectedRangeText}</span>
          </button>

          {/* Payments / Payouts Toggle Switch */}
          <div className="inline-flex bg-[#f3f4f3] p-1.5 rounded-2xl border border-border">
            <button
              type="button"
              onClick={() => setActiveTab("Payments")}
              className={`px-6 py-2 text-sm font-semibold rounded-xl transition-all duration-200 cursor-pointer ${activeTab === "Payments"
                ? "bg-[#0da34c] text-white shadow-sm"
                : "text-[#6D6D6D] hover:text-slate-800"
                }`}
            >
              Payments
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("Payouts")}
              className={`px-6 py-2 text-sm font-semibold rounded-xl transition-all duration-200 cursor-pointer ${activeTab === "Payouts"
                ? "bg-[#0da34c] text-white shadow-sm"
                : "text-[#6D6D6D] hover:text-slate-800"
                }`}
            >
              Payouts
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards Section */}
      {(() => {
        const paymentsSummaryStats =
          dashboardPaymentsResponse?.data?.summary_stats ||
          dashboardPaymentsResponse?.data?.data?.summary_stats;

        const payoutsSummaryStats =
          dashboardPayoutsResponse?.data?.summary_stats ||
          dashboardPayoutsResponse?.data?.data?.summary_stats;

        return (
          <PayoutStatsCards
            activeTab={activeTab}
            paymentsStats={paymentsSummaryStats}
            payoutsStats={payoutsSummaryStats}
          />
        );
      })()}

      {/* Tables Section */}
      {activeTab === "Payments" ? (
        <PaymentsTable
          data={dashboardPaymentsResponse?.data}
          isLoading={isPaymentsLoading}
          subTab={paymentSubTab}
          onSubTabChange={setPaymentSubTab}
          searchQuery={paymentSearch}
          onSearchChange={setPaymentSearch}
          onPaymentAction={handlePaymentAction}
        />
      ) : (
        <PayoutsTable
          data={dashboardPayoutsResponse?.data}
          isLoading={isPayoutsLoading}
          subTab={payoutSubTab}
          onSubTabChange={setPayoutSubTab}
          searchQuery={payoutSearch}
          onSearchChange={setPayoutSearch}
          onUpdatePayoutStatus={handleUpdatePayoutStatus}
        />
      )}

      {/* Calendar Date Range Modal */}
      <DateRangeModal
        isOpen={isCalendarOpen}
        onClose={() => setIsCalendarOpen(false)}
        startDate={startDate}
        endDate={endDate}
        onSelectRange={(start, end, label) => {
          setStartDate(start);
          setEndDate(end);
          setSelectedRangeText(label || "Select Date Range");
        }}
      />

      {/* Reject Payout Reason Modal */}
      <RejectPayoutModal
        isOpen={isRejectModalOpen}
        onClose={() => {
          setIsRejectModalOpen(false);
          setRejectingPayoutId(null);
        }}
        onSubmit={handleConfirmReject}
        isLoading={rejectPayoutMutation.isPending}
      />
    </div>
  );
}
