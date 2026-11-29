"use client";

import * as React from "react";
import { MdVisibility, MdMoreVert } from "react-icons/md";
import PendingReportDetailModal from "./pending-report-detail-modal";

interface TableProps {
    resolvedTableData?: any;
    isLoading?: boolean;
}

export default function ResolvedReportsTable({ resolvedTableData, isLoading }: TableProps) {
    const [viewingReport, setViewingReport] = React.useState<any | null>(null);

    if (isLoading) {
        return (
            <div className="py-12 text-center text-gray-400 font-medium font-sans animate-pulse">
                Loading resolved reports...
            </div>
        );
    }

    const apiResults =
        resolvedTableData?.results ||
        resolvedTableData?.data?.results ||
        resolvedTableData?.data ||
        (Array.isArray(resolvedTableData) ? resolvedTableData : null);

    const displayReports: any[] = Array.isArray(apiResults)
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
                status: item.status || "Resolved",
                reporter: reporterName,
                reported: reportedName,
                target_source: item.target_source || "USER",
                target_id: item.target_id || null,
                target_details: item.target_details || null,
                reason: item.reason || "General Report",
                date: formattedDate,
                rawItem: item,
            };
        })
        : [];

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
                        displayReports.map((report: any) => (
                            <tr key={report.id} className="hover:bg-gray-50/50 transition-colors">
                                <td className="py-4 px-4 font-medium text-gray-600 max-w-[140px] truncate" title={report.id}>
                                    {report.id}
                                </td>
                                <td className="py-4 px-4 text-center">
                                    <span className="inline-block px-3 py-1 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-600 border border-emerald-100">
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
                                        onClick={() => setViewingReport(report)}
                                        className="inline-flex items-center gap-1.5 text-gray-400 hover:text-emerald-600 font-medium transition-colors cursor-pointer"
                                    >
                                        <MdVisibility className="w-4 h-4" />
                                        <span>View</span>
                                    </button>
                                </td>
                                <td className="py-4 px-4 text-center">
                                    <button
                                        onClick={() => setViewingReport(report)}
                                        className="p-1 text-emerald-600 hover:bg-emerald-50 rounded transition-colors cursor-pointer"
                                    >
                                        <MdMoreVert className="w-5 h-5" />
                                    </button>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan={9} className="py-8 text-center text-gray-400 font-medium">
                                No resolved reports found.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>

            {/* Resolved Report Detail View Modal */}
            <PendingReportDetailModal
                isOpen={Boolean(viewingReport)}
                onClose={() => setViewingReport(null)}
                report={viewingReport}
            />
        </div>
    );
}