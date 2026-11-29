

import Image from "next/image";

interface RecentActivityPanelProps {
  activities?: any[];
}

export default function RecentActivityPanel({ activities = [] }: RecentActivityPanelProps) {
  const safeActivities = Array.isArray(activities) ? activities : [];

  return (
    <div className="bg-white border border-border p-6 rounded-2xl shadow-sm flex flex-col lg:col-span-6 font-sans">
      <h2 className="text-lg font-bold text-slate-900 mb-4 border-b border-border pb-3">Recent Activity</h2>

      {safeActivities.length === 0 ? (
        <div className="py-8 text-center text-xs text-[#6D6D6D]">
          No recent activity found
        </div>
      ) : (
        <div className="space-y-4 overflow-y-auto flex-1 max-h-[300px] pr-1">
          {safeActivities.map((act) => {
            const avatarSrc =
              act?.user_avatar ||
              act?.avatar ||
              "/default-avatar.svg";
            const userName = act?.user_name || act?.user || "User";
            const actionText = act?.action || "";
            const timeAgo = act?.time_ago || act?.time || "";

            return (
              <div key={act.id || act.created_at} className="flex items-center gap-3 py-1">
                <div className="relative w-9 h-9 rounded-full overflow-hidden border border-border shrink-0 bg-zinc-100">
                  <Image
                    src={avatarSrc}
                    alt={userName}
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
                <div className="flex-1 text-sm min-w-0">
                  <p className="text-slate-800 text-xs font-semibold leading-snug">
                    {actionText}
                  </p>
                  <p className="text-[11px] text-[#6D6D6D] mt-0.5">{timeAgo}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
