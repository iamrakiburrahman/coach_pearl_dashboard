"use client";

import * as React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getCoachingStyles,
  createCoachingStyle,
  deleteCoachingStyle,
  getExpertiseAreas,
  createExpertiseArea,
  deleteExpertiseArea,
  getExpertiseLevels,
  createExpertiseLevel,
  deleteExpertiseLevel,
} from "@/services/coaches.coachingInfor.service";
import { Button } from "@/components/ui/button";
import { MdClose, MdInfoOutline } from "react-icons/md";
import { toast } from "sonner";

export interface CoachingStyleItem {
  id: string;
  name: string;
  created_at?: string;
}

export interface ExpertiseAreaItem {
  id: string;
  name: string;
  created_at?: string;
}

export interface ExpertiseLevelItem {
  id: string;
  name: string;
  created_at?: string;
}

interface CoachInfoManagerProps {
  activeTab: "all" | "info";
}

export default function CoachInfoManager({ activeTab }: CoachInfoManagerProps) {
  const queryClient = useQueryClient();

  // --- 1. COACHING STYLES (TanStack Query & Mutations) ---
  const {
    data: coachingStylesResponse,
    isLoading: isStylesLoading,
  } = useQuery({
    queryKey: ["coachingStyles"],
    queryFn: () => getCoachingStyles(),
    enabled: activeTab === "info",
  });

  const coachingStyles: CoachingStyleItem[] = React.useMemo(() => {
    const resData = coachingStylesResponse?.data;
    if (Array.isArray(resData?.data)) return resData.data;
    if (Array.isArray(resData)) return resData;
    if (Array.isArray(resData?.results)) return resData.results;
    return [];
  }, [coachingStylesResponse]);

  const [newStyle, setNewStyle] = React.useState("");

  const createStyleMutation = useMutation({
    mutationFn: (name: string) => createCoachingStyle({ name }),
    onSuccess: (res) => {
      if (res.success) {
        toast.success("Coaching style created successfully");
        setNewStyle("");
        queryClient.invalidateQueries({ queryKey: ["coachingStyles"] });
      } else {
        toast.error(res.message || "Failed to create coaching style");
      }
    },
    onError: (error: any) => {
      toast.error(error?.message || "Failed to create coaching style");
    },
  });

  const deleteStyleMutation = useMutation({
    mutationFn: (id: string) => deleteCoachingStyle(id),
    onSuccess: (res) => {
      if (res.success) {
        toast.success("Coaching style deleted successfully");
        queryClient.invalidateQueries({ queryKey: ["coachingStyles"] });
      } else {
        toast.error(res.message || "Failed to delete coaching style");
      }
    },
    onError: (error: any) => {
      toast.error(error?.message || "Failed to delete coaching style");
    },
  });

  const handleAddStyle = () => {
    const trimmed = newStyle.trim();
    if (!trimmed) {
      toast.error("Please enter a coaching style name");
      return;
    }
    createStyleMutation.mutate(trimmed);
  };

  // --- 2. EXPERTISE AREAS (TanStack Query & Mutations) ---
  const {
    data: expertiseAreasResponse,
    isLoading: isExpertiseLoading,
  } = useQuery({
    queryKey: ["expertiseAreas"],
    queryFn: () => getExpertiseAreas(),
    enabled: activeTab === "info",
  });

  const expertiseAreas: ExpertiseAreaItem[] = React.useMemo(() => {
    const resData = expertiseAreasResponse?.data;
    if (Array.isArray(resData?.data)) return resData.data;
    if (Array.isArray(resData)) return resData;
    if (Array.isArray(resData?.results)) return resData.results;
    return [];
  }, [expertiseAreasResponse]);

  const [newExpertise, setNewExpertise] = React.useState("");

  const createExpertiseMutation = useMutation({
    mutationFn: (name: string) => createExpertiseArea({ name }),
    onSuccess: (res) => {
      if (res.success) {
        toast.success("Expertise area created successfully");
        setNewExpertise("");
        queryClient.invalidateQueries({ queryKey: ["expertiseAreas"] });
      } else {
        toast.error(res.message || "Failed to create expertise area");
      }
    },
    onError: (error: any) => {
      toast.error(error?.message || "Failed to create expertise area");
    },
  });

  const deleteExpertiseMutation = useMutation({
    mutationFn: (id: string) => deleteExpertiseArea(id),
    onSuccess: (res) => {
      if (res.success) {
        toast.success("Expertise area deleted successfully");
        queryClient.invalidateQueries({ queryKey: ["expertiseAreas"] });
      } else {
        toast.error(res.message || "Failed to delete expertise area");
      }
    },
    onError: (error: any) => {
      toast.error(error?.message || "Failed to delete expertise area");
    },
  });

  const handleAddExpertise = () => {
    const trimmed = newExpertise.trim();
    if (!trimmed) {
      toast.error("Please enter an expertise area name");
      return;
    }
    createExpertiseMutation.mutate(trimmed);
  };

  // --- 3. EXPERTISE LEVELS (TanStack Query & Mutations) ---
  const {
    data: expertiseLevelsResponse,
    isLoading: isLevelsLoading,
  } = useQuery({
    queryKey: ["expertiseLevels"],
    queryFn: () => getExpertiseLevels(),
    enabled: activeTab === "info",
  });

  const expertiseLevels: ExpertiseLevelItem[] = React.useMemo(() => {
    const resData = expertiseLevelsResponse?.data;
    if (Array.isArray(resData?.data)) return resData.data;
    if (Array.isArray(resData)) return resData;
    if (Array.isArray(resData?.results)) return resData.results;
    return [];
  }, [expertiseLevelsResponse]);

  const [newLevel, setNewLevel] = React.useState("");

  const createLevelMutation = useMutation({
    mutationFn: (name: string) => createExpertiseLevel({ name }),
    onSuccess: (res) => {
      if (res.success) {
        toast.success("Expertise level created successfully");
        setNewLevel("");
        queryClient.invalidateQueries({ queryKey: ["expertiseLevels"] });
      } else {
        toast.error(res.message || "Failed to create expertise level");
      }
    },
    onError: (error: any) => {
      toast.error(error?.message || "Failed to create expertise level");
    },
  });

  const deleteLevelMutation = useMutation({
    mutationFn: (id: string) => deleteExpertiseLevel(id),
    onSuccess: (res) => {
      if (res.success) {
        toast.success("Expertise level deleted successfully");
        queryClient.invalidateQueries({ queryKey: ["expertiseLevels"] });
      } else {
        toast.error(res.message || "Failed to delete expertise level");
      }
    },
    onError: (error: any) => {
      toast.error(error?.message || "Failed to delete expertise level");
    },
  });

  const handleAddLevel = () => {
    const trimmed = newLevel.trim();
    if (!trimmed) {
      toast.error("Please enter an expertise level name");
      return;
    }
    createLevelMutation.mutate(trimmed);
  };

  // Main Skeleton Loader for initial load
  if (activeTab === "info" && isStylesLoading && isExpertiseLoading && isLevelsLoading) {
    return (
      <div className="space-y-6 animate-pulse font-sans">
        <div className="bg-white border border-border rounded-2xl h-48" />
        <div className="bg-white border border-border rounded-2xl h-48" />
        <div className="bg-white border border-border rounded-2xl h-48" />
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      {/* 1. Coaching Style Options */}
      <div className="bg-white border border-border rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-slate-800">Coaching Style Options</h3>

        {/* Important alert banner */}
        <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-4 flex items-start gap-3 text-[#0da34c]">
          <MdInfoOutline className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-bold text-[#0da34c]">Important Note</p>
            <p className="text-[#6D6D6D] mt-0.5">
              These are multi-select tags. Coaches can choose multiple styles that describe their approach.
            </p>
          </div>
        </div>

        {/* Input row */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAddStyle();
          }}
          className="flex gap-3"
        >
          <input
            type="text"
            placeholder="Add new coaching style..."
            value={newStyle}
            onChange={(e) => setNewStyle(e.target.value)}
            disabled={createStyleMutation.isPending}
            className="flex-1 bg-[#f8faf8] border border-border rounded-xl px-4 py-2.5 text-[14px] text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all disabled:opacity-50"
          />
          <Button
            type="submit"
            disabled={createStyleMutation.isPending}
            className="bg-[#0da34c] hover:bg-[#0da34c]/95 text-white font-semibold text-sm px-6 h-10 shadow-sm cursor-pointer shrink-0 disabled:opacity-50"
          >
            {createStyleMutation.isPending ? "Saving..." : "Save"}
          </Button>
        </form>

        <div className="text-xs font-semibold text-[#6D6D6D] pt-1">Available Coaching Styles</div>
        
        {/* API Dynamic Styles */}
        {isStylesLoading ? (
          <div className="flex flex-wrap gap-2 pt-1 animate-pulse">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-7 w-28 bg-zinc-200 rounded-lg" />
            ))}
          </div>
        ) : coachingStyles.length === 0 ? (
          <p className="text-xs text-[#6D6D6D] italic">No coaching styles found.</p>
        ) : (
          <div className="flex flex-wrap gap-2 pt-1">
            {coachingStyles.map((item) => (
              <span
                key={item.id || item.name}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#f3f4f3] rounded-lg text-xs font-semibold text-slate-800 border border-border"
              >
                {item.name}
                <button
                  type="button"
                  onClick={() => {
                    if (item.id) deleteStyleMutation.mutate(item.id);
                  }}
                  disabled={deleteStyleMutation.isPending}
                  className="hover:text-red-600 transition-colors p-0.5 rounded-full hover:bg-black/5 cursor-pointer disabled:opacity-50"
                  aria-label={`Remove style ${item.name}`}
                >
                  <MdClose className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* 2. Expertise Areas */}
      <div className="bg-white border border-border rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-slate-800">Expertise Areas</h3>

        {/* Input row */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAddExpertise();
          }}
          className="flex gap-3"
        >
          <input
            type="text"
            placeholder="Add new expertise area..."
            value={newExpertise}
            onChange={(e) => setNewExpertise(e.target.value)}
            disabled={createExpertiseMutation.isPending}
            className="flex-1 bg-[#f8faf8] border border-border rounded-xl px-4 py-2.5 text-[14px] text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all disabled:opacity-50"
          />
          <Button
            type="submit"
            disabled={createExpertiseMutation.isPending}
            className="bg-[#0da34c] hover:bg-[#0da34c]/95 text-white font-semibold text-sm px-6 h-10 shadow-sm cursor-pointer shrink-0 disabled:opacity-50"
          >
            {createExpertiseMutation.isPending ? "Saving..." : "Save"}
          </Button>
        </form>

        <div className="text-xs font-semibold text-[#6D6D6D] pt-1">Available Expertise Areas</div>
        
        {/* API Dynamic Expertise Areas */}
        {isExpertiseLoading ? (
          <div className="flex flex-wrap gap-2 pt-1 animate-pulse">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-7 w-28 bg-zinc-200 rounded-lg" />
            ))}
          </div>
        ) : expertiseAreas.length === 0 ? (
          <p className="text-xs text-[#6D6D6D] italic">No expertise areas found.</p>
        ) : (
          <div className="flex flex-wrap gap-2 pt-1">
            {expertiseAreas.map((item) => (
              <span
                key={item.id || item.name}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#f3f4f3] rounded-lg text-xs font-semibold text-slate-800 border border-border"
              >
                {item.name}
                <button
                  type="button"
                  onClick={() => {
                    if (item.id) deleteExpertiseMutation.mutate(item.id);
                  }}
                  disabled={deleteExpertiseMutation.isPending}
                  className="hover:text-red-600 transition-colors p-0.5 rounded-full hover:bg-black/5 cursor-pointer disabled:opacity-50"
                  aria-label={`Remove expertise ${item.name}`}
                >
                  <MdClose className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* 3. Expertise Levels */}
      <div className="bg-white border border-border rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-slate-800">Expertise Levels</h3>

        {/* Input row */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAddLevel();
          }}
          className="flex gap-3"
        >
          <input
            type="text"
            placeholder="Add new expertise level..."
            value={newLevel}
            onChange={(e) => setNewLevel(e.target.value)}
            disabled={createLevelMutation.isPending}
            className="flex-1 bg-[#f8faf8] border border-border rounded-xl px-4 py-2.5 text-[14px] text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all disabled:opacity-50"
          />
          <Button
            type="submit"
            disabled={createLevelMutation.isPending}
            className="bg-[#0da34c] hover:bg-[#0da34c]/95 text-white font-semibold text-sm px-6 h-10 shadow-sm cursor-pointer shrink-0 disabled:opacity-50"
          >
            {createLevelMutation.isPending ? "Saving..." : "Save"}
          </Button>
        </form>

        <div className="text-xs font-semibold text-[#6D6D6D] pt-1">Available Expertise Levels</div>

        {/* API Dynamic Expertise Levels */}
        {isLevelsLoading ? (
          <div className="flex flex-wrap gap-2 pt-1 animate-pulse">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-7 w-28 bg-zinc-200 rounded-lg" />
            ))}
          </div>
        ) : expertiseLevels.length === 0 ? (
          <p className="text-xs text-[#6D6D6D] italic">No expertise levels found.</p>
        ) : (
          <div className="flex flex-wrap gap-2 pt-1">
            {expertiseLevels.map((item) => (
              <span
                key={item.id || item.name}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#f3f4f3] rounded-lg text-xs font-semibold text-slate-800 border border-border"
              >
                {item.name}
                <button
                  type="button"
                  onClick={() => {
                    if (item.id) deleteLevelMutation.mutate(item.id);
                  }}
                  disabled={deleteLevelMutation.isPending}
                  className="hover:text-red-600 transition-colors p-0.5 rounded-full hover:bg-black/5 cursor-pointer disabled:opacity-50"
                  aria-label={`Remove level ${item.name}`}
                >
                  <MdClose className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
