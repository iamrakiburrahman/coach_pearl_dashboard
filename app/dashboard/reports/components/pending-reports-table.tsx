"use client";

import * as React from "react";
import { MdVisibility, MdMoreVert } from "react-icons/md";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import ResolveReportModal from "./resolve-report-modal";
import PendingReportDetailModal from "./pending-report-detail-modal";
import { resolveDashboardReport } from "@/services/report.service";

export interface Report {
    id: string;
    status: string;
    reporter: string;
    reported: string;
    target_source?: string;
    target_id?: string;
    target_details?: any;
    reason: string;
    date: string;
    description?: string;
    rawItem?: any;
}

interface TableProps {
    pendingTableData?: any;
    isLoading?: boolean;
}

export default function PendingReportsTable({ pendingTableData, isLoading }: TableProps) {
    const queryClient = useQueryClient();
    const [activeMenuId, setActiveMenuId] = React.useState<string | null>(null);
    const [viewingReport, setViewingReport] = React.useState<Report | null>(null);
    const [resolvingReport, setResolvingReport] = React.useState<Report | null>(null);

    const resolveMutation = useMutation({
        mutationFn: ({ id, note }: { id: string; note: string }) =>
            resolveDashboardReport(id, {
                resolution_message: note || "User warned and temporary restriction applied.",
            }),
        onSuccess: (res, variables) => {
            if (res.success) {
                toast.success(`Report resolved successfully!`);
                queryClient.invalidateQueries({ queryKey: ["dashboardReports"] });
                setResolvingReport(null);
            } else {
                toast.error(res.message || "Failed to resolve report.");
            }
        },
        onError: (err: any) => {
            toast.error(err?.message || "Something went wrong while resolving the report.");
        },
    });

    // Close menu when clicking outside
    React.useEffect(() => {
        const handleOutsideClick = () => setActiveMenuId(null);
        window.addEventListener("click", handleOutsideClick);
        return () => window.removeEventListener("click", handleOutsideClick);
    }, []);

    if (isLoading) {
        return (
            <div className="py-12 text-center text-gray-400 font-medium font-sans animate-pulse">
                Loading pending reports...
            </div>
        );
    }

    const apiResults =
        pendingTableData?.results ||
        pendingTableData?.data?.results ||
        pendingTableData?.data ||
        (Array.isArray(pendingTableData) ? pendingTableData : null);

    const displayReports: Report[] = Array.isArray(apiResults)
        ? apiResults.map((item: any, idx: number) => {
            const reporterName =
                item.reporter?.full_name ||
                item.reporter?.email ||
                (typeof item.reporter === "string" ? item.reporter : "Unknown Reporter");

            const reportedName =
                item.reported_user?.full_name ||
                item.reported_user?.email ||
                item.reported_user?.name ||
                (typeof item.reported === "string" ? item.reported : "Unknown User");

            let formattedDate = item.date || "N/A";
            if (item.created_at) {
                try {
                    formattedDate = new Date(item.created_at).toISOString().split("T")[0];
                } catch {
                    formattedDate = String(item.created_at);
                }
            }

            return {
                id: item.id || `rep-${idx}`,
                status: item.status || "Pending",
                reporter: reporterName,
                reported: reportedName,
                target_source: item.target_source || "USER",
                target_id: item.target_id || null,
                target_details: item.target_details || null,
                reason: item.reason || "General Report",
                date: formattedDate,
                description: item.details || item.description || "",
                rawItem: item,
            };
        })
        : [];

    const handleOpenViewModal = (e: React.MouseEvent, report: Report) => {
        e.stopPropagation();
        setActiveMenuId(null);
        setViewingReport(report);
    };

    const handleOpenResolveModal = (e: React.MouseEvent, report: Report) => {
        e.stopPropagation();
        setActiveMenuId(null);
        setResolvingReport(report);
    };

    const handleConfirmResolve = (note: string) => {
        if (!resolvingReport) return;
        resolveMutation.mutate({ id: resolvingReport.id, note });
    };

    const getTargetBadge = (source?: string) => {
        const s = (source || "USER").toUpperCase();
        if (s === "POST") {
            return (
                <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                    Post
                </span>
            );
        }
        if (s === "COMMENT") {
            return (
                <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                    Comment
                </span>
            );
        }
        if (s === "COACH") {
            return (
                <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-emerald-50 text-[#0da34c] border border-emerald-200">
                    Coach
                </span>
            );
        }
        if (s === "GROUP") {
            return (
                <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                    Group
                </span>
            );
        }
        return (
            <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                Profile
            </span>
        );
    };

    return (
        <div className="overflow-x-auto font-sans">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="bg-gray-100 text-gray-700 text-xs font-semibold">
                        <th className="py-3 px-4 rounded-l-lg">Report ID</th>
                        <th className="py-3 px-4 text-center">Status</th>
                        <th className="py-3 px-4 text-center">Target</th>
                        <th className="py-3 px-4">Reporter</th>
                        <th className="py-3 px-4">Reported</th>
                        <th className="py-3 px-4 text-center">Reason</th>
                        <th className="py-3 px-4 text-center">Date</th>
                        <th className="py-3 px-4 text-center">View Report</th>
                        <th className="py-3 px-4 rounded-r-lg text-center">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-xs">
                    {displayReports.length > 0 ? (
                        displayReports.map((report) => (
                            <tr key={report.id} className="hover:bg-gray-50/50 transition-colors">
                                <td className="py-4 px-4 font-medium text-gray-600 max-w-[140px] truncate" title={report.id}>
                                    {report.id}
                                </td>
                                <td className="py-4 px-4 text-center">
                                    <span className="inline-block px-3 py-1 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-500 border border-amber-100">
                                        {report.status}
                                    </span>
                                </td>
                                <td className="py-4 px-4 text-center">
                                    {getTargetBadge(report.target_source)}
                                </td>
                                <td className="py-4 px-4 text-gray-700 font-medium">{report.reporter}</td>
                                <td className="py-4 px-4 text-gray-700 font-medium">{report.reported}</td>
                                <td className="py-4 px-4 text-center">
                                    <span className="inline-block px-3 py-1 bg-gray-50 border border-gray-100 rounded-md text-gray-700 text-[11px]">
                                        {report.reason}
                                    </span>
                                </td>
                                <td className="py-4 px-4 text-center text-gray-400">{report.date}</td>
                                <td className="py-4 px-4 text-center">
                                    <button
                                        onClick={(e) => handleOpenViewModal(e, report)}
                                        className="inline-flex items-center gap-1.5 text-gray-400 hover:text-[#0da34c] font-medium transition-colors cursor-pointer"
                                    >
                                        <MdVisibility className="w-4 h-4" />
                                        <span>View</span>
                                    </button>
                                </td>
                                <td className="py-4 px-4 text-center relative whitespace-nowrap">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setActiveMenuId((prev) => (prev === report.id ? null : report.id));
                                        }}
                                        className="p-1 text-emerald-600 hover:bg-emerald-50 rounded transition-colors cursor-pointer"
                                        aria-label="Actions"
                                    >
                                        <MdMoreVert className="w-5 h-5" />
                                    </button>

                                    {/* Action Popup Menu */}
                                    {activeMenuId === report.id && (
                                        <div
                                            className="absolute right-4 top-10 mt-1 z-30 w-32 bg-white border border-gray-100 rounded-xl shadow-lg p-1.5 text-left animate-in fade-in zoom-in-95 duration-100"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <button
                                                onClick={(e) => handleOpenResolveModal(e, report)}
                                                className="w-full px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-emerald-50 hover:text-[#0da34c] rounded-lg transition-all text-left cursor-pointer"
                                            >
                                                Resolve
                                            </button>
                                        </div>
                                    )}
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan={9} className="py-8 text-center text-gray-400 font-medium">
                                No pending reports found.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>

            {/* View Pending Report Details Modal */}
            <PendingReportDetailModal
                isOpen={Boolean(viewingReport)}
                onClose={() => setViewingReport(null)}
                report={viewingReport}
                onResolve={() => {
                    if (viewingReport) {
                        const target = viewingReport;
                        setViewingReport(null);
                        setResolvingReport(target);
                    }
                }}
            />

            {/* Dedicated Resolve Modal Component */}
            <ResolveReportModal
                isOpen={Boolean(resolvingReport)}
                onClose={() => setResolvingReport(null)}
                onSubmit={handleConfirmResolve}
                isSubmitting={resolveMutation.isPending}
            />
        </div>
    );
}