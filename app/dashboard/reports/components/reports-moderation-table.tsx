"use client";

import { useState } from "react";
import { MdSearch, MdClose } from "react-icons/md";
import PendingReportsTable from "./pending-reports-table";
import ResolvedReportsTable from "./resolved-reports-table";
import { useQuery } from "@tanstack/react-query";
import { fetchDashboardReports } from "@/services/report.service";
import StatCard from "@/components/ui/dashboardCard";
import { Button } from "@/components/ui/button";

export default function ReportsAndModerationContainer() {
    const [activeTab, setActiveTab] = useState<"Pending" | "Resolved">("Pending");
    const [searchTerm, setSearchTerm] = useState("");
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [targetSource, setTargetSource] = useState<string>("ALL");
    const [page, setPage] = useState(1);
    const [pageSize] = useState(10);

    const {
        data: reportsResponse,
        isLoading: isReportsLoading,
        isFetching,
    } = useQuery({
        queryKey: ["dashboardReports", activeTab, searchTerm, targetSource, page, pageSize],
        queryFn: () =>
            fetchDashboardReports({
                status: activeTab,
                search: searchTerm.trim() || undefined,
                target_source: targetSource === "ALL" ? undefined : targetSource,
                page,
                page_size: pageSize,
            }),
    });

    const handleTabChange = (tab: "Pending" | "Resolved") => {
        setActiveTab(tab);
        setPage(1);
    };

    const handleSearchChange = (term: string) => {
        setSearchTerm(term);
        setPage(1);
    };

    const handleTargetSourceChange = (src: string) => {
        setTargetSource(src);
        setPage(1);
    };

    const totalCount: number =
        (reportsResponse?.data as { count?: number })?.count ??
        (activeTab === "Pending"
            ? (reportsResponse?.data as { pending_count?: number })?.pending_count
            : (reportsResponse?.data as { resolved_count?: number })?.resolved_count) ??
        0;

    const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

    return (
        <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                    title="Total Open Reports"
                    value={(reportsResponse?.data as { all_reports_count?: number })?.all_reports_count || "0"}
                />
                <StatCard
                    title="Pending Reports"
                    value={(reportsResponse?.data as { pending_count?: number })?.pending_count || "0"}
                />
                <StatCard
                    title="Resolved Reports"
                    value={(reportsResponse?.data as { resolved_count?: number })?.resolved_count || "0"}
                />
            </div>

            <div className="w-full bg-white rounded-2xl p-6 shadow-sm border border-gray-100 font-sans">
                {/* Header Section */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800">
                            {activeTab} Moderation Reports
                        </h2>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Review and resolve user-flagged comments, posts, and profiles.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        {isSearchOpen ? (
                            <div className="relative flex items-center">
                                <input
                                    type="text"
                                    placeholder="Search by reason, reporter, or reported user..."
                                    value={searchTerm}
                                    onChange={(e) => handleSearchChange(e.target.value)}
                                    className="pl-3 pr-8 py-1.5 text-xs border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 transition-all w-64 text-gray-800"
                                    autoFocus
                                />
                                {searchTerm && (
                                    <button
                                        type="button"
                                        onClick={() => handleSearchChange("")}
                                        className="absolute right-2 text-gray-400 hover:text-gray-600 cursor-pointer"
                                    >
                                        <MdClose className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                        ) : null}

                        <button
                            type="button"
                            onClick={() => setIsSearchOpen(!isSearchOpen)}
                            className="p-2 text-emerald-600 bg-emerald-50 rounded-xl hover:bg-emerald-100 transition-colors cursor-pointer"
                            title="Toggle Search"
                        >
                            <MdSearch className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Filter Controls Bar: Status Tabs & Target Source Selector */}
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-2 border-b border-gray-50">
                    {/* Status Tabs */}
                    <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg w-fit">
                        <button
                            type="button"
                            onClick={() => handleTabChange("Pending")}
                            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                                activeTab === "Pending"
                                    ? "bg-emerald-600 text-white shadow-sm"
                                    : "text-gray-600 hover:text-gray-900"
                            }`}
                        >
                            Pending ({(reportsResponse?.data as { pending_count?: number })?.pending_count || 0})
                        </button>
                        <button
                            type="button"
                            onClick={() => handleTabChange("Resolved")}
                            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                                activeTab === "Resolved"
                                    ? "bg-emerald-600 text-white shadow-sm"
                                    : "text-gray-600 hover:text-gray-900"
                            }`}
                        >
                            Resolved ({(reportsResponse?.data as { resolved_count?: number })?.resolved_count || 0})
                        </button>
                    </div>

                    {/* Target Source Filter Dropdown */}
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">
                            Filter Target:
                        </span>
                        <select
                            value={targetSource}
                            onChange={(e) => handleTargetSourceChange(e.target.value)}
                            className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                        >
                            <option value="ALL">All Targets</option>
                            <option value="POST">Posts</option>
                            <option value="COMMENT">Comments</option>
                            <option value="USER">User Profiles</option>
                            <option value="COACH">Coach Profiles</option>
                            <option value="GROUP">Groups</option>
                        </select>
                    </div>
                </div>

                {/* Table Rendering */}
                <div className={`transition-opacity duration-200 ${isFetching && !isReportsLoading ? "opacity-60" : "opacity-100"}`}>
                    {activeTab === "Pending" ? (
                        <PendingReportsTable pendingTableData={reportsResponse?.data} isLoading={isReportsLoading} />
                    ) : (
                        <ResolvedReportsTable resolvedTableData={reportsResponse?.data} isLoading={isReportsLoading} />
                    )}
                </div>

                {/* Pagination Controls */}
                {totalCount > 0 && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 mt-4 border-t border-gray-100 text-xs text-gray-500 font-sans">
                        <div>
                            Showing {(page - 1) * pageSize + 1} to{" "}
                            {Math.min(page * pageSize, totalCount)} of {totalCount} reports
                        </div>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={page <= 1 || isReportsLoading}
                                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                                className="text-xs h-8 px-3 border-gray-200 text-gray-700 hover:bg-gray-50 cursor-pointer disabled:opacity-50"
                            >
                                Previous
                            </Button>
                            <span className="px-2 font-medium text-gray-700">
                                Page {page} of {totalPages}
                            </span>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={page >= totalPages || isReportsLoading}
                                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                                className="text-xs h-8 px-3 border-gray-200 text-gray-700 hover:bg-gray-50 cursor-pointer disabled:opacity-50"
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
