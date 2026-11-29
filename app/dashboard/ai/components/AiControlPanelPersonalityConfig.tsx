"use client";

import * as React from "react";

export interface AiControlPanelPersonalityConfigProps {
  selectedTone: string;
  setSelectedTone: (tone: string) => void;
  empathyLevel: number;
  setEmpathyLevel: (level: number) => void;
  customInstructions: string;
  setCustomInstructions: (instructions: string) => void;
  onSave?: () => void;
  onSynchronize?: () => void;
}

const TONES_LIST = ["Friendly", "Professional", "Empathetic", "Direct", "Encouraging"];

export default function AiControlPanelPersonalityConfig({
  selectedTone,
  setSelectedTone,
  empathyLevel,
  setEmpathyLevel,
  customInstructions,
  setCustomInstructions,
  onSave,
  onSynchronize,
}: AiControlPanelPersonalityConfigProps) {
  const [isToneDropdownOpen, setIsToneDropdownOpen] = React.useState(false);

  const handleSave = () => {
    if (onSave) {
      onSave();
    } else {
      alert("Changes saved successfully!");
    }
  };

  const handleSynchronize = () => {
    if (onSynchronize) {
      onSynchronize();
    } else {
      alert("AI settings synchronized!");
    }
  };

  return (
    <div className="bg-white border border-border p-6 rounded-2xl shadow-sm flex flex-col font-sans">
      <h3 className="text-lg font-bold text-slate-800 tracking-tight mb-6">
        AI Personality and Tones
      </h3>

      <div className="space-y-5">
        {/* Dropdown tone selector */}
        <div className="flex flex-col relative">
          <span className="text-xs font-semibold text-[#6D6D6D] mb-2 font-sans">
            Select a Tone
          </span>
          <button
            type="button"
            onClick={() => setIsToneDropdownOpen(!isToneDropdownOpen)}
            className="w-full bg-white border border-[#E2E8F0] rounded-xl px-4 py-3 text-sm text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-[#0da34c] transition-all flex justify-between items-center cursor-pointer font-sans h-11"
          >
            <span>{selectedTone}</span>
            <svg
              className={`w-4 h-4 text-slate-400 transition-transform ${
                isToneDropdownOpen ? "rotate-180" : ""
              }`}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
            </svg>
          </button>

          {isToneDropdownOpen && (
            <div className="absolute top-[68px] z-30 w-full bg-white border border-border rounded-xl shadow-lg p-1.5 flex flex-col animate-in fade-in duration-100">
              {TONES_LIST.map((tone) => (
                <button
                  key={tone}
                  type="button"
                  onClick={() => {
                    setSelectedTone(tone);
                    setIsToneDropdownOpen(false);
                  }}
                  className="w-full px-3 py-2 text-sm text-slate-700 hover:bg-[#f8faf8] hover:text-[#0da34c] rounded-lg transition-colors text-left cursor-pointer font-medium"
                >
                  {tone}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Slider selector */}
        <div className="flex flex-col">
          <span className="text-xs font-semibold text-[#6D6D6D] mb-2 font-sans">
            Empathy Level
          </span>
          <div className="flex items-center gap-4 py-2">
            <input
              type="range"
              min="0"
              max="100"
              value={empathyLevel}
              onChange={(e) => setEmpathyLevel(Number(e.target.value))}
              className="flex-1 accent-[#0da34c] h-1.5 bg-[#e2e8e2] rounded-lg appearance-none cursor-pointer"
            />
            <span className="text-sm font-bold text-slate-800 w-8 text-right font-sans">
              {empathyLevel}%
            </span>
          </div>
        </div>

        {/* Instructions text area */}
        <div className="flex flex-col">
          <span className="text-xs font-semibold text-[#6D6D6D] mb-2 font-sans">
            Custom AI Instructions
          </span>
          <textarea
            placeholder="Enter here"
            value={customInstructions}
            onChange={(e) => setCustomInstructions(e.target.value)}
            className="w-full bg-white border border-[#E2E8F0] rounded-xl px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0da34c] transition-all h-28 resize-none font-sans"
          />
        </div>

        {/* Save Buttons */}
        <div className="flex gap-4 pt-2">
          <button
            type="button"
            onClick={handleSave}
            className="flex-1 border border-[#0da34c] text-[#0da34c] hover:bg-[#e8f5e9]/30 rounded-xl py-2.5 text-sm font-bold transition-all h-11 cursor-pointer font-sans bg-white"
          >
            Save Changes
          </button>
          <button
            type="button"
            onClick={handleSynchronize}
            className="flex-1 bg-[#0da34c] hover:bg-[#0da34c]/95 text-white rounded-xl py-2.5 text-sm font-bold transition-all h-11 cursor-pointer shadow-sm font-sans"
          >
            Save →
          </button>
        </div>
      </div>
    </div>
  );
}
