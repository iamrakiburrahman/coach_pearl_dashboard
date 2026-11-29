/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { MdCheckCircle } from "react-icons/md";

interface CoachApprovalPanelProps {
  approvals?: any;
  onApprove: (id: string) => void;
}

export default function CoachApprovalPanel({ approvals, onApprove }: CoachApprovalPanelProps) {
  const router = useRouter();

  // Handle both array input or object payload format { total_pending_count, coaches: [...] }
  const coachList: any[] = Array.isArray(approvals)
    ? approvals
    : Array.isArray(approvals?.coaches)
    ? approvals.coaches
    : [];

  return (
    <div className="bg-white border border-border p-6 rounded-2xl shadow-sm flex flex-col justify-between min-h-[360px] font-sans">
      <div>
        <div className="flex items-center justify-between mb-4 border-b border-border pb-3">
          <h2 className="text-lg font-bold text-slate-900">Coach Approval</h2>
          {approvals?.total_pending_count !== undefined && (
            <span className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200/60 px-2.5 py-1 rounded-full">
              {approvals.total_pending_count} Pending
            </span>
          )}
        </div>

        <div className="space-y-4 max-h-[220px] overflow-y-auto pr-1">
          {coachList.length === 0 ? (
            <div className="text-center py-8 text-xs text-[#6D6D6D]">
              No pending applications
            </div>
          ) : (
            coachList.map((appr) => {
              const avatarSrc =
                appr?.avatar ||
                "/default-avatar.svg";
              const coachName = appr?.name || "Unknown Coach";
              const coachSubtitle =
                appr?.subtitle ||
                `${appr?.specialty || "Coaching"} • ${appr?.experience || ""}`;
              const statusText = appr?.status || "Pending";

              return (
                <div
                  key={appr.id}
                  onClick={() => router.push(`/dashboard/coaches/${appr.id}`)}
                  className="flex items-center justify-between py-2 border-b border-zinc-100 last:border-b-0 hover:bg-zinc-50/60 px-2 rounded-xl transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative w-10 h-10 rounded-full overflow-hidden border border-border shrink-0 bg-zinc-100">
                      <Image
                        src={avatarSrc}
                        alt={coachName}
                        width={40}
                        height={40}
                        unoptimized
                        className="object-cover w-full h-full"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "/default-avatar.svg";
                        }}
                      />
                    </div>
                    <div className="text-sm min-w-0">
                      <p className="font-bold text-slate-800 truncate text-xs">{coachName}</p>
                      <p className="text-[11px] text-[#6D6D6D] truncate mt-0.5">{coachSubtitle}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="text-[10px] font-semibold text-amber-600 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded-md uppercase tracking-wider">
                      {statusText}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onApprove(appr.id);
                      }}
                      className="p-1 text-[#0da34c] hover:bg-emerald-50 rounded-full transition-colors cursor-pointer"
                      title="Approve immediately"
                    >
                      <MdCheckCircle className="w-5.5 h-5.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <Button
        onClick={() => router.push("/dashboard/coaches")}
        className="w-full mt-4 flex items-center justify-center gap-2 py-3 cursor-pointer text-sm font-semibold tracking-wide"
      >
        Review Applications →
      </Button>
    </div>
  );
}
