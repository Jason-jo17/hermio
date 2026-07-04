// src/components/shared/JurisdictionSelector.tsx
"use client";

import React from "react";
import { useAppStore } from "@/store/app";

const jurisdictions = [
  { id: "US", label: "US (SEC/FINRA)", icon: "🇺🇸" },
  { id: "India", label: "India (SEBI)", icon: "🇮🇳" },
  { id: "EU", label: "EU (ESMA)", icon: "🇪🇺" },
] as const;

export function JurisdictionSelector(): React.ReactElement {
  const { jurisdiction, setJurisdiction } = useAppStore();

  return (
    <div className="flex items-center gap-2 bg-white/5 border border-white/10 p-1 rounded-lg">
      {jurisdictions.map((j) => (
        <button
          key={j.id}
          onClick={() => setJurisdiction(j.id as any)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
            jurisdiction === j.id
              ? "bg-white text-black shadow-lg"
              : "text-gray-400 hover:text-white"
          }`}
        >
          <span>{j.icon}</span>
          <span className="hidden sm:inline">{j.id}</span>
        </button>
      ))}
    </div>
  );
}
