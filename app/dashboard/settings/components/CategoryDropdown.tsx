"use client";

import * as React from "react";
import { MdPerson, MdFitnessCenter } from "react-icons/md";

interface CategoryDropdownProps {
  activeType: "User" | "Coach";
  onSelectType: (type: "User" | "Coach") => void;
}

export default function CategoryDropdown({ activeType, onSelectType }: CategoryDropdownProps) {
  return (
    <div className="inline-flex items-center p-1 bg-card border border-border rounded-xl shadow-xs">
      <button
        type="button"
        onClick={() => onSelectType("User")}
        className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all duration-200 flex items-center gap-2 cursor-pointer ${
          activeType === "User"
            ? "bg-primary text-primary-foreground shadow-xs"
            : "text-slate-600 hover:text-primary hover:bg-slate-50"
        }`}
      >
        <MdPerson className="w-3.5 h-3.5" />
        <span>User Packages</span>
      </button>

      <button
        type="button"
        onClick={() => onSelectType("Coach")}
        className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all duration-200 flex items-center gap-2 cursor-pointer ${
          activeType === "Coach"
            ? "bg-primary text-primary-foreground shadow-xs"
            : "text-slate-600 hover:text-primary hover:bg-slate-50"
        }`}
      >
        <MdFitnessCenter className="w-3.5 h-3.5" />
        <span>Coach Packages</span>
      </button>
    </div>
  );
}

