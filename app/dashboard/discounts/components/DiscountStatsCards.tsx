"use client";

import * as React from "react";
import StatCard from "@/components/ui/dashboardCard";
import { Discount } from "../types";
import { MdDiscount, MdCheckCircle, MdCardGiftcard, MdBarChart } from "react-icons/md";

interface DiscountStatsCardsProps {
  discounts: Discount[];
  totalCount: number;
  isLoading?: boolean;
}

export default function DiscountStatsCards({
  discounts,
  totalCount,
  isLoading = false,
}: DiscountStatsCardsProps) {
  const activeCount = React.useMemo(() => {
    return discounts.filter((d) => d.is_active).length;
  }, [discounts]);

  const totalUsedCount = React.useMemo(() => {
    return discounts.reduce((acc, curr) => acc + (Number(curr.used_count) || 0), 0);
  }, [discounts]);

  const freeGrantCount = React.useMemo(() => {
    return discounts.filter((d) => d.discount_type === "FREE").length;
  }, [discounts]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        title="Total Discounts"
        value={isLoading ? "..." : totalCount}
        valueColor="text-slate-800 font-bold"
        icon={<MdDiscount className="w-6 h-6 text-[#0da34c]" />}
        iconBg="bg-emerald-50"
      />
      <StatCard
        title="Active Promos"
        value={isLoading ? "..." : activeCount}
        valueColor="text-[#0da34c] font-bold"
        icon={<MdCheckCircle className="w-6 h-6 text-blue-600" />}
        iconBg="bg-blue-50"
      />
      <StatCard
        title="Total Redemptions"
        value={isLoading ? "..." : totalUsedCount}
        valueColor="text-purple-600 font-bold"
        icon={<MdBarChart className="w-6 h-6 text-purple-600" />}
        iconBg="bg-purple-50"
      />
      <StatCard
        title="Free Grants"
        value={isLoading ? "..." : freeGrantCount}
        valueColor="text-amber-600 font-bold"
        icon={<MdCardGiftcard className="w-6 h-6 text-amber-600" />}
        iconBg="bg-amber-50"
      />
    </div>
  );
}
