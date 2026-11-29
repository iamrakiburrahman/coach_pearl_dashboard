"use client";

import * as React from "react";
import StatCard from "@/components/ui/dashboardCard";
import {
  MdAttachMoney,
  MdAccessTime,
  MdAutorenew,
  MdWarning,
  MdAccountBalanceWallet,
  MdCheckCircle,
  MdErrorOutline
} from "react-icons/md";

interface SummaryStatsData {
  total_amount?: string;
  total_platform_fee?: string;
  total_net_amount?: string;
  succeeded_count?: number;
  [key: string]: any;
}

interface PayoutStatsCardsProps {
  activeTab: "Payments" | "Payouts";
  paymentsStats?: SummaryStatsData;
  payoutsStats?: SummaryStatsData;
}

export default function PayoutStatsCards({ activeTab, paymentsStats, payoutsStats }: PayoutStatsCardsProps) {
  const formatCurrency = (val?: string | number) => {
    if (val === undefined || val === null) return "$0.00";
    const numStr = String(val);
    if (numStr.startsWith("$")) return numStr;
    return `$${numStr}`;
  };

  if (activeTab === "Payments") {
    const totalAmount = paymentsStats?.total_amount;
    const platformFee = paymentsStats?.total_platform_fee;
    const netAmount = paymentsStats?.total_net_amount;
    const succeededCount = paymentsStats?.succeeded_count ?? 0;

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-sans">
        <StatCard
          title="Total Amount"
          value={formatCurrency(totalAmount)}
          valueColor="text-[#0da34c] font-bold"
          icon={<MdAccountBalanceWallet className="w-6 h-6 text-emerald-600" />}
          iconBg="bg-emerald-50"
        />
        <StatCard
          title="Total Platform Fee"
          value={formatCurrency(platformFee)}
          valueColor="text-amber-600 font-bold"
          icon={<MdAttachMoney className="w-6 h-6 text-amber-600" />}
          iconBg="bg-amber-50"
        />
        <StatCard
          title="Total Net Amount"
          value={formatCurrency(netAmount)}
          valueColor="text-blue-600 font-bold"
          icon={<MdAccessTime className="w-6 h-6 text-blue-600" />}
          iconBg="bg-blue-50"
        />
        <StatCard
          title="Successful Transactions"
          value={String(succeededCount)}
          valueColor="text-slate-800 font-bold"
          icon={<MdCheckCircle className="w-6 h-6 text-[#0da34c]" />}
          iconBg="bg-emerald-50"
        />
      </div>
    );
  }

  const approvedAmount = payoutsStats?.approved_amount;
  const approvedCount = payoutsStats?.approved_count ?? 0;
  const pendingCount = payoutsStats?.pending_count ?? 0;
  const rejectedCount = payoutsStats?.rejected_count ?? 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-sans">
      <StatCard
        title="Approved Amount"
        value={formatCurrency(approvedAmount)}
        valueColor="text-[#0da34c] font-bold"
        icon={<MdAccountBalanceWallet className="w-6 h-6 text-emerald-600" />}
        iconBg="bg-emerald-50"
      />
      <StatCard
        title="Approved Payouts"
        value={String(approvedCount)}
        valueColor="text-[#0da34c] font-bold"
        icon={<MdCheckCircle className="w-6 h-6 text-blue-600" />}
        iconBg="bg-blue-50"
      />
      <StatCard
        title="Pending Payouts"
        value={String(pendingCount)}
        valueColor="text-amber-600 font-bold"
        icon={<MdAccessTime className="w-6 h-6 text-amber-600" />}
        iconBg="bg-amber-50"
      />
      <StatCard
        title="Rejected Payouts"
        value={String(rejectedCount)}
        valueColor="text-red-500 font-bold"
        icon={<MdErrorOutline className="w-6 h-6 text-red-500" />}
        iconBg="bg-red-50"
      />
    </div>
  );
}
