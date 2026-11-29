"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchUserStats } from "@/services/user.service";
import UserStatsCards from "@/components/users/UserStatsCards";
import UserTable from "@/components/users/UserTable";

export default function UserManagementPage() {
  const { data: statsResponse, isLoading: isStatsLoading } = useQuery({
    queryKey: ["userStats"],
    queryFn: fetchUserStats,
  });

  const statsData = statsResponse?.data?.data || statsResponse?.data;
  console.log(statsResponse, "stats response");
  return (
    <div className="space-y-6 font-sans animate-in fade-in duration-300">
      <UserStatsCards stats={statsData} isLoading={isStatsLoading} />
      <UserTable />
    </div>
  );
}
