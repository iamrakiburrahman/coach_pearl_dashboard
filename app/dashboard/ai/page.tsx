"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { MdArrowBack } from "react-icons/md";

import {
  AiControlPanelStatsCards,
  AiControlPanelPersonalityConfig,
  AiControlPanelQuickSettings,
  AiControlPanelWisdomSource,
  AiControlPanelMilestones,
  AiControlPanelReportsTable,
  ManualQuote,
  MilestoneItem,
} from "./components";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchAiControlPanelStats,
  fetchAiPersonalitySettings,
  updateAiPersonalitySettings,
  UpdateAiPersonalityPayload,
  fetchAiQuickSettings,
  updateAiQuickSettings,
  UpdateAiQuickSettingsPayload,
  createDailyWisdom,
  CreateDailyWisdomPayload,
  fetchDailyWisdoms,
  deleteDailyWisdom,
  fetchAiMilestones,
  createAiMilestone,
  CreateAiMilestonePayload,
  deleteAiMilestone,
  fetchAiReports,
} from "@/services/aicontrolPanel.service";
import { toast } from "sonner";

export default function AIControlPanelPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: aicontrolpanelStates } = useQuery({
    queryKey: ["ai_control_panel_stats"],
    queryFn: () => fetchAiControlPanelStats(),
  });

  const { data: getAiPersonalityTones } = useQuery({
    queryKey: ["ai-personality-tones"],
    queryFn: () => fetchAiPersonalitySettings(),
  });

  const { data: getAiQuickSettings } = useQuery({
    queryKey: ["ai-personality-quick"],
    queryFn: () => fetchAiQuickSettings(),
  });

  const { data: getDailyWisdoms } = useQuery({
    queryKey: ["ai-daily-wisdoms"],
    queryFn: () => fetchDailyWisdoms(),
  });

  const { data: getAiMilestones } = useQuery({
    queryKey: ["ai-milestones"],
    queryFn: () => fetchAiMilestones(),
  });

  const { data: getAiReports } = useQuery({
    queryKey: ["ai-reports"],
    queryFn: () => fetchAiReports(),
  });

  // Extract stats data safely from API response structure
  const statsData =
    aicontrolpanelStates?.data?.data ||
    aicontrolpanelStates?.data ||
    aicontrolpanelStates;

  // View toggle state: "config" or "reports"
  const [view, setView] = React.useState<"config" | "reports">("config");

  // AI Personality states
  const [selectedTone, setSelectedTone] = React.useState("Choose one");
  const [empathyLevel, setEmpathyLevel] = React.useState(80);
  const [customInstructions, setCustomInstructions] = React.useState("");

  // Quick Settings toggle states
  const [dailyWisdomEnabled, setDailyWisdomEnabled] = React.useState(true);
  const [followUpEnabled, setFollowUpEnabled] = React.useState(true);
  const [emotionalDetectionEnabled, setEmotionalDetectionEnabled] = React.useState(true);

  // Daily Wisdom Source states
  const [wisdomMode, setWisdomMode] = React.useState<"Manual" | "AI">("Manual");
  const [manualQuotes, setManualQuotes] = React.useState<ManualQuote[]>([]);

  // Milestone Days states
  const [milestones, setMilestones] = React.useState<MilestoneItem[]>([]);

  // Sync personality settings from API response
  React.useEffect(() => {
    const pData =
      getAiPersonalityTones?.data?.data ||
      getAiPersonalityTones?.data ||
      getAiPersonalityTones;

    if (pData) {
      if (pData.tone) {
        setSelectedTone(pData.tone);
      }
      if (typeof pData.empathy_level === "number") {
        setEmpathyLevel(pData.empathy_level);
      }
      if (typeof pData.custom_instructions === "string") {
        setCustomInstructions(pData.custom_instructions);
      }
    }
  }, [getAiPersonalityTones]);

  // Sync quick settings from API response
  React.useEffect(() => {
    const qData =
      getAiQuickSettings?.data?.data ||
      getAiQuickSettings?.data ||
      getAiQuickSettings;

    if (qData) {
      if (typeof qData.daily_wisdom === "boolean") {
        setDailyWisdomEnabled(qData.daily_wisdom);
      }
      if (typeof qData.follow_up_milestone_messages === "boolean") {
        setFollowUpEnabled(qData.follow_up_milestone_messages);
      }
      if (typeof qData.emotional_detection === "boolean") {
        setEmotionalDetectionEnabled(qData.emotional_detection);
      }
      if (qData.daily_wisdom_source) {
        const src = String(qData.daily_wisdom_source).toUpperCase();
        setWisdomMode(src.includes("AI") ? "AI" : "Manual");
      }
    }
  }, [getAiQuickSettings]);

  // Sync daily wisdoms from API response
  React.useEffect(() => {
    const responsePayload = getDailyWisdoms?.data || getDailyWisdoms;
    const wisdomsData =
      responsePayload?.results ||
      responsePayload?.data?.results ||
      responsePayload?.data;

    if (Array.isArray(wisdomsData)) {
      const formattedQuotes: ManualQuote[] = wisdomsData.map((item: any) => ({
        id: item.id || Date.now(),
        date: item.date || item.created_at || "",
        text: item.quote || item.text || "",
      }));
      setManualQuotes(formattedQuotes);
    }
  }, [getDailyWisdoms]);

  // Sync milestones from API response
  React.useEffect(() => {
    const responsePayload = getAiMilestones?.data || getAiMilestones;
    const milestonesData =
      responsePayload?.results ||
      responsePayload?.data?.results ||
      responsePayload?.data;

    if (Array.isArray(milestonesData)) {
      const formattedMilestones: MilestoneItem[] = milestonesData.map((item: any) => {
        let displayDay = "";
        if (typeof item.day === "number") {
          displayDay = `Day ${item.day}`;
        } else if (typeof item.day === "string") {
          displayDay = item.day.startsWith("Day") ? item.day : `Day ${item.day}`;
        } else if (item.day_number) {
          displayDay = `Day ${item.day_number}`;
        } else {
          displayDay = "Day";
        }

        return {
          id: String(item.id || Date.now()),
          day: displayDay,
          quote: item.quote || "",
        };
      });
      setMilestones(formattedMilestones);
    }
  }, [getAiMilestones]);

  // Mutation for updating personality settings
  const personalityMutation = useMutation({
    mutationFn: (payload: UpdateAiPersonalityPayload) => updateAiPersonalitySettings(payload),
    onSuccess: (res) => {
      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ["ai-personality-tones"] });
      }
    },
  });

  const handleSavePersonality = async () => {
    try {
      const payload: UpdateAiPersonalityPayload = {
        tone: selectedTone,
        empathy_level: empathyLevel,
        custom_instructions: customInstructions,
      };
      const res = await personalityMutation.mutateAsync(payload);
      if (res.success) {
        toast.success("Personality settings saved successfully!");
      } else {
        toast.error(res.message || "Failed to save settings");
      }
    } catch (err: any) {
      console.error("Failed to save personality settings:", err);
    }
  };

  // Mutation for updating quick settings
  const quickSettingsMutation = useMutation({
    mutationFn: (payload: UpdateAiQuickSettingsPayload) => updateAiQuickSettings(payload),
    onSuccess: (res) => {
      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ["ai-personality-quick"] });
      }
    },
  });

  const handleUpdateQuickSettings = async (
    newWisdom?: boolean,
    newFollowUp?: boolean,
    newEmotional?: boolean,
    newWisdomMode?: "Manual" | "AI"
  ) => {
    const updatedWisdom = newWisdom ?? dailyWisdomEnabled;
    const updatedFollowUp = newFollowUp ?? followUpEnabled;
    const updatedEmotional = newEmotional ?? emotionalDetectionEnabled;
    const updatedWisdomMode = newWisdomMode ?? wisdomMode;

    if (newWisdom !== undefined) setDailyWisdomEnabled(newWisdom);
    if (newFollowUp !== undefined) setFollowUpEnabled(newFollowUp);
    if (newEmotional !== undefined) setEmotionalDetectionEnabled(newEmotional);
    if (newWisdomMode !== undefined) setWisdomMode(newWisdomMode);

    const payload: UpdateAiQuickSettingsPayload = {
      daily_wisdom: updatedWisdom,
      follow_up_milestone_messages: updatedFollowUp,
      emotional_detection: updatedEmotional,
      daily_wisdom_source: updatedWisdomMode === "AI" ? "AI_MODE" : "MANUAL",
    };

    try {
      const res = await quickSettingsMutation.mutateAsync(payload);
      if (res.success) {
        toast.success("Quick settings updated successfully!");
      } else {
        toast.error(res.message || "Failed to update quick settings");
      }
    } catch (err) {
      console.error("Failed to update quick settings:", err);
    }
  };

  // Mutation for creating daily wisdom
  const createWisdomMutation = useMutation({
    mutationFn: (payload: CreateDailyWisdomPayload) => createDailyWisdom(payload),
    onSuccess: (res) => {
      if (res.success) {
        toast.success("Daily wisdom created successfully!");
        queryClient.invalidateQueries({ queryKey: ["ai-daily-wisdoms"] });
      } else {
        toast.error(res.message || "Failed to create daily wisdom");
      }
    },
  });

  // Mutation for deleting daily wisdom
  const deleteWisdomMutation = useMutation({
    mutationFn: (id: number | string) => deleteDailyWisdom(id),
    onSuccess: (res) => {
      if (res.success) {
        toast.success("Daily wisdom deleted successfully!");
        queryClient.invalidateQueries({ queryKey: ["ai-daily-wisdoms"] });
      } else {
        toast.error(res.message || "Failed to delete daily wisdom");
      }
    },
  });

  // Mutation for creating milestone
  const createMilestoneMutation = useMutation({
    mutationFn: (payload: CreateAiMilestonePayload) => createAiMilestone(payload),
    onSuccess: (res) => {
      if (res.success) {
        toast.success("Milestone created successfully!");
        queryClient.invalidateQueries({ queryKey: ["ai-milestones"] });
      } else {
        toast.error(res.message || "Failed to create milestone");
      }
    },
  });

  // Mutation for deleting milestone
  const deleteMilestoneMutation = useMutation({
    mutationFn: (id: number | string) => deleteAiMilestone(id),
    onSuccess: (res) => {
      if (res.success) {
        toast.success(res?.data?.message || "Milestone deleted successfully!");
        queryClient.invalidateQueries({ queryKey: ["ai-milestones"] });
      } else {
        toast.error(res.message || "Failed to delete milestone");
      }
    },
  });

  const [aiTrainingInstructions, setAiTrainingInstructions] = React.useState(
    "Generate uplifting, secular, non-religious quotes under 25 words. Avoid clichés, politics, and references to weight loss or appearance. Voice: warm, grounded, calm."
  );

  // Handle adding manual quote
  const handleAddManualQuote = async (rawDate: string, text: string) => {
    try {
      await createWisdomMutation.mutateAsync({
        date: rawDate,
        quote: text,
      });
    } catch (err) {
      console.error("Failed to create daily wisdom:", err);
    }
  };

  // Handle deleting manual quote
  const handleDeleteManualQuote = async (id: number | string) => {
    try {
      await deleteWisdomMutation.mutateAsync(id);
    } catch (err) {
      console.error("Failed to delete daily wisdom:", err);
    }
  };

  // Handle adding milestone
  const handleAddMilestone = async (rawDay: string, quote?: string) => {
    const parsedDayNumber = parseInt(rawDay.replace(/\D/g, ""), 10);
    const dayValue = isNaN(parsedDayNumber) ? rawDay : parsedDayNumber;

    try {
      await createMilestoneMutation.mutateAsync({
        day: dayValue,
        quote: quote || "",
      });
    } catch (err) {
      console.error("Failed to create milestone:", err);
    }
  };

  // Handle deleting milestone
  const handleDeleteMilestone = async (id: string) => {
    try {
      await deleteMilestoneMutation.mutateAsync(id);
    } catch (err) {
      console.error("Failed to delete milestone:", err);
    }
  };



  return (
    <div className="space-y-6 font-sans animate-in fade-in duration-300">
      {/* Top Stats Summary Section */}
      <AiControlPanelStatsCards stats={statsData} />

      {view === "config" ? (
        <>
          {/* Navigation Redirect Button to Reports subview */}
          <div className="flex justify-end pr-1">
            <Button
              onClick={() => setView("reports")}
              className="bg-[#0da34c] hover:bg-[#0da34c]/95 text-white font-bold text-sm px-6 py-2 rounded-xl transition-all cursor-pointer shadow-sm font-sans"
            >
              AI Reports →
            </Button>
          </div>

          {/* Main Configuration Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
            {/* Left Column: AI Personality & Tones */}
            <div className="lg:col-span-6 space-y-6 flex flex-col">
              <AiControlPanelPersonalityConfig
                selectedTone={selectedTone}
                setSelectedTone={setSelectedTone}
                empathyLevel={empathyLevel}
                setEmpathyLevel={setEmpathyLevel}
                customInstructions={customInstructions}
                setCustomInstructions={setCustomInstructions}
                onSave={handleSavePersonality}
                onSynchronize={handleSavePersonality}
              />
            </div>

            {/* Right Column: Quick Settings */}
            <div className="lg:col-span-4 space-y-6">
              <AiControlPanelQuickSettings
                dailyWisdomEnabled={dailyWisdomEnabled}
                setDailyWisdomEnabled={(val) => handleUpdateQuickSettings(val, undefined, undefined, undefined)}
                followUpEnabled={followUpEnabled}
                setFollowUpEnabled={(val) => handleUpdateQuickSettings(undefined, val, undefined, undefined)}
                emotionalDetectionEnabled={emotionalDetectionEnabled}
                setEmotionalDetectionEnabled={(val) => handleUpdateQuickSettings(undefined, undefined, val, undefined)}
              />
            </div>
          </div>

          {/* Daily Wisdom Source Section */}
          <AiControlPanelWisdomSource
            wisdomMode={wisdomMode}
            setWisdomMode={(mode) => handleUpdateQuickSettings(undefined, undefined, undefined, mode)}
            manualQuotes={manualQuotes}
            onAddManualQuote={handleAddManualQuote}
            onDeleteManualQuote={handleDeleteManualQuote}
            aiTrainingInstructions={aiTrainingInstructions}
            setAiTrainingInstructions={setAiTrainingInstructions}
          />

          {/* Milestone Days Section */}
          <AiControlPanelMilestones
            milestones={milestones}
            onAddMilestone={handleAddMilestone}
            onDeleteMilestone={handleDeleteMilestone}
          />
        </>
      ) : (
        /* Reports Subview */
        <div className="bg-white border border-border p-6 rounded-2xl shadow-sm flex flex-col animate-in fade-in duration-200 font-sans">
          <button
            type="button"
            onClick={() => setView("config")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0da34c] hover:underline mb-6 cursor-pointer focus:outline-none self-start font-sans"
          >
            <MdArrowBack className="w-4 h-4" />
            <span>Back to Settings</span>
          </button>

          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-slate-800 tracking-tight leading-snug font-sans">
              Reports list
            </h2>
          </div>

          <AiControlPanelReportsTable allReports={getAiReports?.data} />
        </div>
      )}
    </div>
  );
}
