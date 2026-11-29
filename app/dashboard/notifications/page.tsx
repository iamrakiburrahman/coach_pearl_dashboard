"use client";

import * as React from "react";
import { Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { MdAdd, MdNotifications, MdSettingsSuggest } from "react-icons/md";
import PushNotificationModal from "./components/PushNotificationModal";
import NotificationCenter from "@/components/notifications/NotificationCenter";

import { useQuery, useMutation } from "@tanstack/react-query";
import { fetchNotificationSettings, updateNotificationSettings } from "@/services/notification.service";
import { toast } from "sonner";

interface NotificationRule {
  id: string;
  title: string;
  description: string;
  enabled: boolean;
}

function NotificationsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Tab state: "all" for notification feed, "push" for push rules configuration
  const tabParam = searchParams.get("tab");
  const [activeTab, setActiveTab] = React.useState<"all" | "push">(
    tabParam === "push" ? "push" : "all"
  );

  React.useEffect(() => {
    if (tabParam === "push" || tabParam === "all") {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const handleTabChange = (tab: "all" | "push") => {
    setActiveTab(tab);
    const params = new URLSearchParams(window.location.search);
    params.set("tab", tab);
    router.replace(`/dashboard/notifications?${params.toString()}`);
  };

  // Push Rules logic
  const { data: notificationSettingsResponse, refetch } = useQuery({
    queryKey: ["notificationSettings"],
    queryFn: () => fetchNotificationSettings(),
  });

  const { mutate: updateSettings } = useMutation({
    mutationFn: (payload: Record<string, boolean>) => updateNotificationSettings(payload),
    onSuccess: (res) => {
      if (res.success) {
        toast.success("Notification settings updated successfully");
        refetch();
      } else {
        toast.error(res.message);
      }
    },
    onError: (err: any) => {
      console.error("Error updating notification settings:", err);
      toast.error("Failed to update notification settings");
    },
  });

  const [rules, setRules] = React.useState<NotificationRule[]>([
    { id: "coach_message_received", title: "Coach Message Received", description: "When a coach replies to a user", enabled: true },
    { id: "daily_wisdom_drop", title: "Daily Wisdom Drop", description: "Morning motivational quote", enabled: false },
    { id: "missed_session_alert", title: "Missed Session Alert", description: "5 mins after scheduled start time", enabled: true },
    { id: "coach_bidding_alerts", title: "Coach Bidding Alerts", description: "notifying coaches about new bid", enabled: true },
  ]);

  React.useEffect(() => {
    const apiData = notificationSettingsResponse?.data;
    if (apiData) {
      setRules((prevRules) =>
        prevRules.map((rule) => ({
          ...rule,
          enabled: typeof apiData[rule.id] === "boolean" ? apiData[rule.id] : rule.enabled,
        }))
      );
    }
  }, [notificationSettingsResponse]);

  const [isModalOpen, setIsModalOpen] = React.useState(false);

  const handleToggleRule = (id: string) => {
    const updatedRules = rules.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r));
    setRules(updatedRules);

    const payload: Record<string, boolean> = {};
    updatedRules.forEach((rule) => {
      payload[rule.id] = rule.enabled;
    });

    updateSettings(payload);
  };

  return (
    <div className="space-y-6 font-sans animate-in fade-in duration-300">
      {/* Top Header Navigation Tabs */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border pb-4">
        {/* Tab Switcher */}
        <div className="flex items-center gap-1 bg-[#f4f7f4] p-1.5 rounded-xl border border-border/60">
          <button
            type="button"
            onClick={() => handleTabChange("all")}
            className={`flex items-center gap-2 px-4 py-2 text-xs md:text-sm font-bold rounded-lg transition-all cursor-pointer ${
              activeTab === "all"
                ? "bg-white text-slate-900 shadow-sm border border-border/80"
                : "text-[#6D6D6D] hover:text-slate-800"
            }`}
          >
            <MdNotifications className="w-4 h-4 text-primary" />
            <span>All Notifications</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange("push")}
            className={`flex items-center gap-2 px-4 py-2 text-xs md:text-sm font-bold rounded-lg transition-all cursor-pointer ${
              activeTab === "push"
                ? "bg-white text-slate-900 shadow-sm border border-border/80"
                : "text-[#6D6D6D] hover:text-slate-800"
            }`}
          >
            <MdSettingsSuggest className="w-4 h-4 text-emerald-700" />
            <span>Push Rules & Broadcast</span>
          </button>
        </div>

        {/* Action Button for Push Rules */}
        {activeTab === "push" && (
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="bg-primary hover:bg-primary/95 text-white text-xs md:text-sm font-bold px-5 py-2.5 rounded-xl shadow-sm transition-all cursor-pointer flex items-center gap-1.5 focus:outline-none"
          >
            <MdAdd className="w-4 h-4" />
            <span>Broadcast Push</span>
          </button>
        )}
      </div>

      {/* Tab 1: All Notifications Feed & Center */}
      {activeTab === "all" && <NotificationCenter />}

      {/* Tab 2: Push Notification Rules & Management */}
      {activeTab === "push" && (
        <div className="bg-white border border-border p-6 rounded-2xl shadow-sm flex flex-col space-y-6">
          <div>
            <h3 className="text-lg font-bold text-slate-800 tracking-tight">
              Active Push Notification Rules
            </h3>
            <p className="text-xs text-[#6D6D6D] mt-0.5">
              Toggle automatic push notification rules and system alert triggers for platform events.
            </p>
          </div>

          <div className="divide-y divide-[#f1f5f1]">
            {rules.map((rule) => (
              <div
                key={rule.id}
                className="flex items-center justify-between py-5 first:pt-0 last:pb-0"
              >
                <div>
                  <p className="text-sm font-bold text-slate-800 font-sans">{rule.title}</p>
                  <p className="text-xs text-[#6D6D6D] font-medium mt-0.5 font-sans">
                    {rule.description}
                  </p>
                </div>

                {/* Sliding switch toggle */}
                <button
                  type="button"
                  onClick={() => handleToggleRule(rule.id)}
                  className={`w-11 h-6 rounded-full transition-colors relative focus:outline-none cursor-pointer ${
                    rule.enabled ? "bg-primary" : "bg-[#e2e8e2]"
                  }`}
                  aria-label={`Toggle ${rule.title}`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform shadow-sm ${
                      rule.enabled ? "translate-x-5" : ""
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal: Push Notification Broadcast Preparation */}
      <PushNotificationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}

export default function NotificationsManagementPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 space-y-4">
          <div className="h-10 bg-zinc-100 rounded-xl w-64 animate-pulse" />
          <div className="h-64 bg-zinc-100 rounded-2xl animate-pulse" />
        </div>
      }
    >
      <NotificationsContent />
    </Suspense>
  );
}
