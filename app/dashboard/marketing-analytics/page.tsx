"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { fetchMarketAnalyticsGraphData, fetchMarketAnalyticsGraphDataOfCoach } from "@/services/marketAnalytics";
import { useQuery } from "@tanstack/react-query";
import { FaChevronDown } from "react-icons/fa6";
import { MdClose, MdSearch } from "react-icons/md";
import {
  Cell,
  Pie,
  PieChart,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from "recharts";
import {
  MarketAnalyticsAgeGraph,
  MarketAnalyticsGenderGraph,
  MarketAnalyticsEmotionalStateGraph,
  MarketAnalyticsLocationGraph,
} from "./components";

const CHART_COLORS = [
  "#8c7dff", // purple/blue
  "#ff8d85", // pink
  "#3cbcd8", // cyan
  "#ffa746", // orange
  "#4e7ef6", // blue
  "#60cf8c", // green
  "#9c6ce1", // violet
  "#ff6c6c", // red
  "#38bdf8", // sky blue
  "#2563eb", // blue
  "#facc15", // yellow
  "#10b981", // emerald
  "#64748b", // slate
  "#f97316", // orange
  "#84cc16"  // lime
];

export default function MarketingAnalyticsPage() {
  const [role, setRole] = React.useState<"User" | "Coach">("User");

  const [customStoryWords, setCustomStoryWords] = React.useState<any[]>([]);
  const [newCategoryName, setNewCategoryName] = React.useState("");

  // Modal State
  const [isModModalOpen, setIsModModalOpen] = React.useState(false);
  const [searchWordQuery, setSearchWordQuery] = React.useState("");
  const [checkedWordIds, setCheckedWordIds] = React.useState<string[]>([]);
  const { data: marketAnalyticsGraphData, isLoading: isUserGraphLoading } = useQuery({
    queryKey: ["market-analytics-graph-user"],
    queryFn: () => fetchMarketAnalyticsGraphData(),
  });
  const { data: marketAnalyticsLocationData, isLoading: isLocationLoading } = useQuery({
    queryKey: ["market-analytics-location"],
    queryFn: () => fetchMarketAnalyticsGraphDataOfCoach(),
  });

  const activeGraphData = role === "Coach"
    ? marketAnalyticsLocationData?.data
    : marketAnalyticsGraphData?.data;

  const isGraphDataLoading = role === "Coach"
    ? isLocationLoading
    : isUserGraphLoading;

  const ageGraphData = activeGraphData?.age_groups;
  const genderGraphData = activeGraphData?.genders;
  const emotionalStatesGraphData = activeGraphData?.emotional_states;
  const locationGraphData = activeGraphData?.locations || marketAnalyticsLocationData?.data?.locations;

  // Story words from API or custom added
  const storyWords = React.useMemo(() => {
    const apiWords = activeGraphData?.story_words || activeGraphData?.user_stories || [];
    if (Array.isArray(apiWords) && apiWords.length > 0) {
      return [...apiWords, ...customStoryWords];
    }
    return customStoryWords;
  }, [activeGraphData, customStoryWords]);

  // Add new story category handler
  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    const newWord = {
      id: String(Date.now()),
      name: newCategoryName.trim(),
      percentage: Math.floor(Math.random() * 20) + 5,
    };
    setCustomStoryWords((prev) => [...prev, newWord]);
    setNewCategoryName("");
  };

  // Word Moderation Modal handlers
  const handleCloseModModal = () => {
    setIsModModalOpen(false);
    setSearchWordQuery("");
    setCheckedWordIds([]);
  };

  // Filter words inside modal based on search filter
  const filteredWords = storyWords.filter((w: any) =>
    (w.name || "").toLowerCase().includes(searchWordQuery.toLowerCase())
  );

  const toggleWordCheckbox = (wordId: string) => {
    setCheckedWordIds((prev) =>
      prev.includes(wordId) ? prev.filter((id) => id !== wordId) : [...prev, wordId]
    );
  };

  const handleToggleAllFiltered = () => {
    const filteredIds = filteredWords.map((w: any) => w.id);
    const allFilteredChecked = filteredIds.every((id: string) => checkedWordIds.includes(id));

    if (allFilteredChecked) {
      setCheckedWordIds((prev) => prev.filter((id) => !filteredIds.includes(id)));
    } else {
      setCheckedWordIds((prev) => Array.from(new Set([...prev, ...filteredIds])));
    }
  };

  const handleDeleteChecked = () => {
    if (checkedWordIds.length === 0) return;
    setCustomStoryWords((prev) => prev.filter((w) => !checkedWordIds.includes(w.id)));
    setCheckedWordIds([]);
    setIsModModalOpen(false);
  };

  return (
    <div className="space-y-6 font-sans animate-in fade-in duration-300">

      {/* Demographics Card Section */}
      <div className="bg-white border border-border rounded-2xl p-6 shadow-sm space-y-6 flex flex-col">
        {/* Card Header title & Subtitle & Dropdown */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex flex-col">
            <h2 className="text-2xl font-sans font-bold text-slate-800">Demographics</h2>
            <p className="text-sm text-slate-500 font-sans mt-1">Select a role to view age, gender, and location distribution</p>
          </div>

          {/* Role select pill filter dropdown */}
          <div className="relative self-end sm:self-auto shrink-0">
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as "User" | "Coach")}
              className="appearance-none bg-[#e8f5e9] border border-[#c8e6c9] rounded-xl px-4 py-2 pr-10 text-sm font-semibold text-[#0da34c] focus:outline-none focus:ring-2 focus:ring-ring transition-all cursor-pointer h-10 min-w-[100px]"
            >
              <option value="User">User</option>
              <option value="Coach">Coach</option>
            </select>
            <FaChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-3 h-3 text-[#0da34c] pointer-events-none" />
          </div>
        </div>

        <div className="space-y-8">
          {/* Age & Gender Row - only when User is selected */}
          {role === "User" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <MarketAnalyticsAgeGraph
                data={ageGraphData}
                isLoading={isGraphDataLoading}
              />
              <MarketAnalyticsGenderGraph
                data={genderGraphData}
                isLoading={isGraphDataLoading}
              />
            </div>
          )}

          {/* Location Section - only when Coach is selected */}
          {role === "Coach" && (
            <MarketAnalyticsLocationGraph
              data={locationGraphData}
              isLoading={isLocationLoading || isGraphDataLoading}
            />
          )}
        </div>
      </div>

      {role === "User" && (
        <>
          {/* Emotional State Card Section */}
          <div className="bg-white border border-border rounded-2xl p-6 shadow-sm space-y-6 flex flex-col">
            <h2 className="text-xl font-sans font-bold text-slate-800">Emotional State</h2>

            <MarketAnalyticsEmotionalStateGraph
              data={emotionalStatesGraphData}
              isLoading={isGraphDataLoading}
            />
          </div>

          {/* User Story Analytics Section */}
          <div className="bg-white border border-border rounded-2xl p-6 shadow-sm space-y-6 flex flex-col">
            {/* Header toolbar */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h2 className="text-xl font-sans font-bold text-slate-800">User Story Analytics</h2>

              {/* Inline Form on the Right */}
              <form onSubmit={handleAddCategory} className="flex gap-2 w-full sm:w-auto self-end sm:self-auto">
                <input
                  type="text"
                  placeholder="Enter here"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="bg-[#f1f1f1] border-none text-sm rounded-xl px-4 py-2 w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-ring transition-all"
                />
                <Button
                  type="submit"
                  className="bg-[#0da34c] hover:bg-[#0da34c]/95 text-white font-semibold rounded-xl text-sm px-6 h-10 shrink-0"
                >
                  Add
                </Button>
              </form>
            </div>

            {/* Total Words & View indicator link */}
            <div className="flex items-center gap-2 -mt-2.5">
              <span className="text-[#6D6D6D] font-semibold text-sm">Total Words {storyWords.length}</span>
              <button
                type="button"
                onClick={() => setIsModModalOpen(true)}
                className="text-[#0DA34C] hover:underline font-bold text-sm cursor-pointer"
              >
                View
              </button>
            </div>

            {/* Donut and Legends Grid */}
            {storyWords.length === 0 ? (
              <div className="py-8 text-center text-[#6D6D6D] text-xs font-semibold border-t border-border/80">
                No story analytics data available.
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 py-4 border-t border-border/80 pt-6">
                {/* Donut Chart on Left */}
                <div className="h-72 w-[350px] relative flex items-center justify-center col-span-1 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart style={{ outline: 'none' }}>
                      <Pie
                        data={storyWords}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={70}
                        paddingAngle={2}
                        dataKey="percentage"
                        nameKey="name"
                        style={{ outline: 'none' }}
                      >
                        {storyWords.map((entry: any, idx: number) => (
                          <Cell key={`cell-${idx}`} fill={CHART_COLORS[idx % CHART_COLORS.length]} style={{ outline: 'none' }} />
                        ))}
                      </Pie>
                      <RechartsTooltip
                        contentStyle={{ fontFamily: '"Segoe UI", sans-serif', borderRadius: "12px", border: "1px solid #e2e8e2" }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Legends Column Grid list on Right */}
                <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3.5 text-sm font-sans self-center">
                  {storyWords.map((word: any, idx: number) => (
                    <div key={word.id || idx} className="flex items-center gap-3 text-[#6D6D6D]">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                      />
                      <span className="font-semibold text-slate-700">{word.name} {word.percentage}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* Word Moderation Modal (Titled "Please confirm Payment" matching layout) */}
      <Modal isOpen={isModModalOpen} onClose={handleCloseModModal} size="lg" title="Please confirm Payment">
        <div className="space-y-4 font-sans text-left">

          <p className="text-xs text-foreground/80 leading-relaxed">
            Select the categories or flag keywords you want to moderate. Checked entries will be purged from tracking databases.
          </p>

          {/* Search bar */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <MdSearch className="w-5 h-5 text-foreground/50" />
            </span>
            <input
              type="text"
              placeholder="Search category word..."
              value={searchWordQuery}
              onChange={(e) => setSearchWordQuery(e.target.value)}
              className="w-full bg-[#f8faf8] border border-border rounded-xl pl-10 pr-4 py-2.5 text-[14px] text-[#6D6D6D] focus:outline-none focus:ring-2 focus:ring-ring transition-all"
            />
            {searchWordQuery && (
              <button
                type="button"
                onClick={() => setSearchWordQuery("")}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-foreground/50 hover:text-foreground cursor-pointer"
              >
                <MdClose className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Toggle all trigger */}
          <div className="flex justify-between items-center text-xs border-b border-border pb-2">
            <span className="text-[#6D6D6D] font-bold">Showing {filteredWords.length} terms</span>
            <button
              type="button"
              onClick={handleToggleAllFiltered}
              className="text-[#0DA34C] hover:underline font-extrabold cursor-pointer"
            >
              Mark as delete
            </button>
          </div>

          {/* Checklist word box */}
          <div className="max-h-60 overflow-y-auto border border-border rounded-xl divide-y divide-border bg-[#f8faf8]">
            {filteredWords.length === 0 ? (
              <div className="text-center py-8 text-xs text-[#6D6D6D] font-medium">
                No matching terms found.
              </div>
            ) : (
              filteredWords.map((word) => {
                const isChecked = checkedWordIds.includes(word.id);
                return (
                  <label
                    key={word.id}
                    className="flex items-center justify-between px-4 py-2.5 hover:bg-zinc-50 cursor-pointer select-none"
                  >
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleWordCheckbox(word.id)}
                        className="h-4 w-4 rounded border-border text-primary focus:ring-ring accent-primary cursor-pointer"
                      />
                      <span className="ml-3 font-semibold text-slate-800 text-[14px]">
                        {word.name}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-[#6D6D6D]/80">
                      Weight: {word.percentage}%
                    </span>
                  </label>
                );
              })
            )}
          </div>

          {/* Footer action buttons */}
          <div className="flex items-center justify-between gap-4 pt-3 border-t border-border mt-5">
            <span className="text-xs font-bold text-slate-700">
              {checkedWordIds.length} word(s) selected
            </span>

            <div className="flex gap-2">
              <Button
                variant="outline"
                type="button"
                onClick={handleCloseModModal}
                className="px-4 text-xs h-9 text-[#6D6D6D] border-border hover:bg-zinc-50 font-semibold cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                type="button"
                onClick={handleDeleteChecked}
                disabled={checkedWordIds.length === 0}
                className="px-4 text-xs h-9 bg-red-600 hover:bg-red-700 text-white font-semibold cursor-pointer"
              >
                Delete
              </Button>
            </div>
          </div>

        </div>
      </Modal>

    </div>
  );
}
