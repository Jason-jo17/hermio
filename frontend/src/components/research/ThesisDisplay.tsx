// src/components/research/ThesisDisplay.tsx
"use client";

import React from "react";
import { ThesisJSON } from "@/types/research";

interface ThesisDisplayProps {
  thesis: ThesisJSON;
}

export function ThesisDisplay({ thesis }: ThesisDisplayProps): React.ReactElement {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="p-8 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-xl">
        <div className="flex justify-between items-start mb-6">
          <h2 className="text-3xl font-bold tracking-tight">Investment Thesis</h2>
          <div className="flex gap-2">
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
              thesis.action === 'BUY' ? 'bg-green-500/20 text-green-400' :
              thesis.action === 'SELL' ? 'bg-red-500/20 text-red-400' :
              'bg-yellow-500/20 text-yellow-400'
            }`}>
              {thesis.action}
            </span>
            <span className="bg-white/10 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
              {thesis.timeframe} Term
            </span>
          </div>
        </div>

        <p className="text-xl text-gray-300 leading-relaxed mb-8">
          {thesis.summary}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full"></span>
              Key Catalysts
            </h3>
            <ul className="space-y-3">
              {thesis.catalysts.map((c, i) => (
                <li key={i} className="text-gray-400 flex gap-3 text-sm">
                  <span className="text-white/20">•</span>
                  {c}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <span className="w-2 h-2 bg-red-500 rounded-full"></span>
              Key Risks
            </h3>
            <ul className="space-y-3">
              {thesis.risks.map((r, i) => (
                <li key={i} className="text-gray-400 flex gap-3 text-sm">
                  <span className="text-white/20">•</span>
                  {r}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 p-6 bg-white/5 border border-white/10 rounded-xl">
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-4">Valuation Assessment</h3>
          <p className="text-gray-300 italic">"{thesis.valuation}"</p>
        </div>
      </div>
    </div>
  );
}
