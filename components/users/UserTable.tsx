"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchDashboardUsers, updateUserStatus } from "@/services/user.service";
import UserActionModal, { ActionType } from "./UserActionModal";
import { Button } from "@/components/ui/button";
import { MdMoreVert, MdSearch, MdClose } from "react-icons/md";
import { toast } from "sonner";

export interface UserApiItem {
  id: string;
  full_name: string | null;
  email: string;
  avatar: string | null;
  status: string;
  no_contact_days: string;
  join_date: string;
  last_active: string;
}

export default function UserTable() {
  const router = useRouter();
  const [page, setPage] = React.useState(1);
  const [pageSize] = React.useState(10);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [activeFilter, setActiveFilter] = React.useState("All Users");
  // status: "Invalid status filter. Must be one of ['active', 'flagged', 'blocked'] or 'all'."
  const getStatusParam = (filter: string) => {
    if (filter === "Active") return "active";
    if (filter === "Flagged") return "flagged";
    if (filter === "Blocked") return "blocked";
    if (filter === "Pending") return "PENDING";
    return undefined;
  };

  const queryClient = useQueryClient();

  const {
    data: dashboardUsersResponse,
    isLoading: isUsersLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ["dashboardUsers", page, pageSize, searchQuery, activeFilter],
    queryFn: () =>
      fetchDashboardUsers({
        page,
        page_size: pageSize,
        search: searchQuery,
        status: getStatusParam(activeFilter),
      }),
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
  console.log(dashboardUsersResponse)
  const apiUsers: UserApiItem[] = dashboardUsersResponse?.data?.results || [];
  const totalCount: number = dashboardUsersResponse?.data?.count || 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  // Action dropdown states
  const [activeMenuUserId, setActiveMenuUserId] = React.useState<string | null>(
    null,
  );

  // Confirmation Modal states
  const [confirmingUser, setConfirmingUser] =
    React.useState<UserApiItem | null>(null);
  const [pendingAction, setPendingAction] = React.useState<ActionType>(null);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // Outside click handler to close dropdown menu
  React.useEffect(() => {
    const handleOutsideClick = () => {
      setActiveMenuUserId(null);
    };
    window.addEventListener("click", handleOutsideClick);
    return () => window.removeEventListener("click", handleOutsideClick);
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setPage(1);
  };

  const handleFilterClick = (filter: string) => {
    setActiveFilter(filter);
    setPage(1);
  };

  const toggleMenu = (e: React.MouseEvent, userId: string) => {
    e.stopPropagation();
    setActiveMenuUserId((prev) => (prev === userId ? null : userId));
  };

  const initiateAction = (
    e: React.MouseEvent,
    user: UserApiItem,
    action: ActionType,
  ) => {
    e.stopPropagation();
    setActiveMenuUserId(null);
    setConfirmingUser(user);
    setPendingAction(action);
    setIsModalOpen(true);
  };

  const handleCancelAction = () => {
    setIsModalOpen(false);
    setConfirmingUser(null);
    setPendingAction(null);
  };

  const handleConfirmAction = async () => {
    if (!confirmingUser || !pendingAction) return;
    setIsSubmitting(true);

    let targetStatus = "active";
    if (pendingAction === "block") targetStatus = "blocked";
    if (pendingAction === "flag") targetStatus = "flagged";
    if (pendingAction === "activate") targetStatus = "active";

    try {
      const res = await updateUserStatus(confirmingUser.id, targetStatus);

      if (res.success) {
        toast.success(res?.data?.message || `User status updated to ${targetStatus}`);
        await queryClient.invalidateQueries({
          queryKey: ["dashboardUsers"],
          refetchType: "all",
        });
        await queryClient.invalidateQueries({
          queryKey: ["userStats"],
          refetchType: "all",
        });
      } else {
        toast.error(res?.message || "Failed to update user status");
        console.log("Failed to update status:", res);
      }
    } catch (err) {
      console.error("Error updating status:", err);
      toast.error("Failed to update user status");
    } finally {
      setIsSubmitting(false);
      setIsModalOpen(false);
      setConfirmingUser(null);
      setPendingAction(null);
    }
  };

  return (
    <div className="bg-white border border-border rounded-2xl shadow-sm overflow-hidden flex flex-col font-sans">
      {/* Heading */}
      <div className="px-6 pt-6 pb-2">
        <h2 className="text-lg font-bold text-slate-800">All Users</h2>
      </div>

      {/* Filter and Search Bar */}
      <div className="px-6 py-4 flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <MdSearch className="w-5 h-5 text-foreground/50" />
          </span>
          <input
            type="text"
            placeholder="Search by Name or Email..."
            value={searchQuery}
            onChange={handleSearchChange}
            className="w-full bg-[#f8faf8] border border-border rounded-xl pl-10 pr-4 py-2.5 text-[14px] text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => {
                setSearchQuery("");
                setPage(1);
              }}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-foreground/50 hover:text-foreground cursor-pointer"
            >
              <MdClose className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="flex bg-[#f3f4f3] p-1 rounded-xl items-center gap-1 self-start md:self-auto overflow-x-auto max-w-full">
          {["All Users", "Active", "Flagged", "Blocked"].map((tab) => {
            const isActive = activeFilter === tab;
            return (
              <button
                key={tab}
                onClick={() => handleFilterClick(tab)}
                className={`
                  px-4 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer
                  ${isActive ? "bg-[#0da34c] text-white shadow-sm" : "text-[#6D6D6D] hover:text-[#585858]"}
                `}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {/* Database Users Table */}
      <div
        className={`overflow-x-auto transition-opacity duration-200 ${
          isFetching && !isUsersLoading ? "opacity-60 pointer-events-none" : "opacity-100"
        }`}
      >
        {isUsersLoading ? (
          <div className="px-6 py-12 space-y-4 animate-pulse">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="flex items-center gap-4 py-3 border-b border-border last:border-b-0"
              >
                <div className="w-10 h-10 bg-zinc-100 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-zinc-100 rounded w-1/4" />
                  <div className="h-3 bg-zinc-100 rounded w-1/3" />
                </div>
                <div className="h-6 bg-zinc-100 rounded w-16" />
              </div>
            ))}
          </div>
        ) : apiUsers.length === 0 ? (
          <div className="text-center py-16 text-[#6D6D6D]">
            <p className="text-base font-semibold">No users found</p>
            <p className="text-xs text-foreground/60 mt-1">
              Try adjusting your search query or filter options.
            </p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 border-b border-border text-[13px] font-semibold text-[#6D6D6D] tracking-wide">
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">E-mail</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">No Contact Days</th>
                <th className="px-6 py-4">Join Date</th>
                <th className="px-6 py-4">Last Active</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-[14px]">
              {apiUsers.map((user) => (
                <tr
                  key={user.id}
                  onClick={() => router.push(`/dashboard/users/${user.id}`)}
                  className="hover:bg-zinc-50/50 cursor-pointer transition-colors"
                >
                  {/* User Profile Avatar & Name */}
                  <td className="px-6 py-4.5 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="relative w-9 h-9 rounded-full overflow-hidden border border-border shrink-0 bg-zinc-100">
                        <Image
                          src={
                            user.avatar ||
                            "/default-avatar.svg"
                          }
                          alt={user.full_name || user.email}
                          width={36}
                          height={36}
                          unoptimized
                          className="object-cover w-full h-full"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              "/default-avatar.svg";
                          }}
                        />
                      </div>
                      <span className="font-bold text-slate-800">
                        {user.full_name || user.email.split("@")[0]}
                      </span>
                    </div>
                  </td>

                  {/* Email */}
                  <td className="px-6 py-4.5 text-[#6D6D6D] max-w-[200px] truncate">
                    {user.email}
                  </td>

                  {/* Status Badge */}
                  <td className="px-6 py-4.5 whitespace-nowrap">
                    <span
                      className={`
                        inline-flex px-2.5 py-0.5 rounded-md text-xs font-semibold uppercase tracking-wider
                        ${user.status === "Active" ||
                          user.status === "APPROVED" ||
                          user.status === "Approved"
                          ? "bg-emerald-50 text-[#0da34c] border border-emerald-100"
                          : ""
                        }
                        ${user.status === "Pending" || user.status === "PENDING"
                          ? "bg-sky-50 text-sky-600 border border-sky-100"
                          : ""
                        }
                        ${user.status === "Flagged" ||
                          user.status === "Rejected" ||
                          user.status === "REJECTED"
                          ? "bg-amber-50 text-amber-600 border border-amber-100"
                          : ""
                        }
                        ${user.status === "Blocked" ||
                          user.status === "Suspended" ||
                          user.status === "SUSPENDED"
                          ? "bg-red-50 text-red-500 border border-red-100"
                          : ""
                        }
                      `}
                    >
                      {user.status}
                    </span>
                  </td>

                  {/* No Contact Days */}
                  <td className="px-6 py-4.5 text-slate-800 font-medium">
                    {user.no_contact_days}
                  </td>

                  {/* Join Date */}
                  <td className="px-6 py-4.5 text-[#6D6D6D]">
                    {user.join_date}
                  </td>

                  {/* Last Active */}
                  <td className="px-6 py-4.5 text-[#6D6D6D]">
                    {user.last_active}
                  </td>

                  {/* Actions Dropdown */}
                  <td className="px-6 py-4.5 text-center relative whitespace-nowrap">
                    <button
                      onClick={(e) => toggleMenu(e, user.id)}
                      className="p-1.5 hover:bg-zinc-100 rounded-full transition-colors inline-block focus:outline-none cursor-pointer"
                      aria-label="Actions menu"
                    >
                      <MdMoreVert className="w-5 h-5 text-slate-500" />
                    </button>

                    {activeMenuUserId === user.id && (
                      <div
                        className="absolute right-6 top-10 mt-1 z-30 w-44 bg-white border border-border rounded-xl shadow-lg p-1.5 animate-in fade-in slide-in-from-top-1 duration-100 text-left flex flex-col whitespace-normal"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {user.status?.toLowerCase() !== "active" &&
                          user.status?.toLowerCase() !== "approved" && (
                            <button
                              onClick={(e) => initiateAction(e, user, "activate")}
                              className="w-full px-3.5 py-2 text-xs font-semibold text-[#6D6D6D] hover:bg-[#f8faf8] hover:text-[#0da34c] rounded-lg transition-colors text-left cursor-pointer"
                            >
                              Activate
                            </button>
                          )}
                        {user.status?.toLowerCase() !== "flagged" &&
                          user.status?.toLowerCase() !== "rejected" && (
                            <button
                              onClick={(e) => initiateAction(e, user, "flag")}
                              className="w-full px-3.5 py-2 text-xs font-semibold text-[#6D6D6D] hover:bg-[#f8faf8] hover:text-amber-600 rounded-lg transition-colors text-left cursor-pointer"
                            >
                              Mark Flag
                            </button>
                          )}
                        {user.status?.toLowerCase() !== "blocked" &&
                          user.status?.toLowerCase() !== "suspended" && (
                            <button
                              onClick={(e) => initiateAction(e, user, "block")}
                              className="w-full px-3.5 py-2 text-xs font-semibold text-red-500 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors text-left cursor-pointer"
                            >
                              Block Account
                            </button>
                          )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Pagination Controls */}
        {totalCount > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-border text-xs text-[#6D6D6D]">
            <div>
              Showing {(page - 1) * pageSize + 1} to{" "}
              {Math.min(page * pageSize, totalCount)} of {totalCount} users
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1 || isUsersLoading}
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                className="text-xs h-8 px-3 border-border text-foreground hover:bg-zinc-50 cursor-pointer"
              >
                Previous
              </Button>
              <span className="px-2 font-medium text-slate-700">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages || isUsersLoading}
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                className="text-xs h-8 px-3 border-border text-foreground hover:bg-zinc-50 cursor-pointer"
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      <UserActionModal
        isOpen={isModalOpen}
        action={pendingAction}
        isSubmitting={isSubmitting}
        onConfirm={handleConfirmAction}
        onCancel={handleCancelAction}
      />
    </div>
  );
}
