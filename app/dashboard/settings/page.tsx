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
  const [isSaving, setIsSaving] = React.useState(false);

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
  }, [settingsResponse]);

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

      {/* Subscription Packages component */}
      <SubscriptionPackages userPlansData={userPlanResponse?.data} />
    </div>
  );
}

