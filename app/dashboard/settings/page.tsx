"use client";

import * as React from "react";
import CommissionCard from "./components/CommissionCard";
import SubscriptionPackages from "./components/SubscriptionPackages";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchPlatformSettings,
  fetchSettingCoachPlan,
  fetchSettingUserPlan,
  updatePlatformSettings,
} from "@/services/setting.service";
import { toast } from "sonner";

export default function PlatformSettingsPage() {
  const queryClient = useQueryClient();

  const { data: settingsResponse, isLoading: isSettingsLoading } = useQuery({
    queryKey: ["platformSettings"],
    queryFn: () => fetchPlatformSettings(),
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

  const { data: userPlanResponse } = useQuery({
    queryKey: ["settingUserPlan"],
    queryFn: () => fetchSettingUserPlan(),
  });

  const { data: coachPlanResponse } = useQuery({
    queryKey: ["settingCoachPlan"],
    queryFn: () => fetchSettingCoachPlan(),
  });

  // Commission rates states
  const [sessionCommission, setSessionCommission] = React.useState<number>(30);
  const [callCommission, setCallCommission] = React.useState<number>(0);
  const [textCommission, setTextCommission] = React.useState<number>(0);
  const [supportEmail, setSupportEmail] = React.useState<string>("");
  const [isSaving, setIsSaving] = React.useState(false);
  const [isSavingSupportEmail, setIsSavingSupportEmail] = React.useState(false);

  const parsePercentage = (val: unknown, fallback: number = 0): number => {
    if (typeof val === "number" && !isNaN(val)) return val;
    if (typeof val === "string") {
      const parsed = parseFloat(val);
      if (!isNaN(parsed)) return parsed;
    }
    return fallback;
  };

  React.useEffect(() => {
    const data = settingsResponse?.data?.data || settingsResponse?.data;
    if (!data) return;
    setSessionCommission(parsePercentage(data.session_commission, 30));
    setCallCommission(parsePercentage(data.call_commission_percentage, 0));
    setTextCommission(parsePercentage(data.text_commission_percentage, 0));
    if (typeof data.support_email === "string") {
      setSupportEmail(data.support_email);
    }
  }, [settingsResponse]);

  const handleSaveSupportEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = supportEmail.trim();
    if (!trimmed) {
      toast.error("Please enter a valid support email");
      return;
    }
    setIsSavingSupportEmail(true);
    try {
      const res = await updatePlatformSettings({ support_email: trimmed });
      if (res.success) {
        toast.success("Support email updated successfully");
        await queryClient.invalidateQueries({
          queryKey: ["platformSettings"],
          refetchType: "all",
        });
      } else {
        toast.error(res.message || "Failed to update support email");
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to update support email");
    } finally {
      setIsSavingSupportEmail(false);
    }
  };

  const handleSaveCommission = async () => {
    setIsSaving(true);
    try {
      const res = await updatePlatformSettings({
        session_commission: sessionCommission.toFixed(2),
        call_commission_percentage: callCommission.toFixed(2),
        text_commission_percentage: textCommission.toFixed(2),
      });

      if (res.success) {
        toast.success(res?.data?.message || "Commission settings updated successfully");
        await queryClient.invalidateQueries({
          queryKey: ["platformSettings"],
          refetchType: "all",
        });
      } else {
        toast.error(res.message || "Failed to update commission settings");
      }
    } catch (err: any) {
      console.error("Error updating settings:", err);
      toast.error(err?.message || "Failed to update commission settings");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 font-sans animate-in fade-in duration-300">
      {/* Pricing & Commissions card */}
      <CommissionCard
        sessionCommission={sessionCommission}
        setSessionCommission={setSessionCommission}
        callCommission={callCommission}
        setCallCommission={setCallCommission}
        textCommission={textCommission}
        setTextCommission={setTextCommission}
        onSave={handleSaveCommission}
        isSaving={isSaving}
        isLoading={isSettingsLoading}
      />

      {/* Support Email card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="mb-4">
          <h3 className="text-base font-semibold text-slate-900">Support Email</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Displayed in the mobile app&apos;s Help &amp; Support screen for users and coaches.
          </p>
        </div>
        <form onSubmit={handleSaveSupportEmail} className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <input
            type="email"
            value={supportEmail}
            onChange={(e) => setSupportEmail(e.target.value)}
            placeholder="support@strongby2.com"
            disabled={isSettingsLoading || isSavingSupportEmail}
            className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            required
          />
          <button
            type="submit"
            disabled={isSettingsLoading || isSavingSupportEmail}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-medium transition-colors cursor-pointer"
          >
            {isSavingSupportEmail ? "Saving..." : "Save Support Email"}
          </button>
        </form>
      </div>

      {/* Subscription Packages component */}
      <SubscriptionPackages userPlansData={userPlanResponse?.data} />
    </div>
  );
}

