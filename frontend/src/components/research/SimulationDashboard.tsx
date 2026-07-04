// src/components/research/SimulationDashboard.tsx
"use client";

import React from "react";
import { motion } from "framer-motion";

interface SimulationDashboardProps {
  results: any;
}

export function SimulationDashboard({ results }: SimulationDashboardProps): React.ReactElement {
  if (!results) return <div>No simulation data available.</div>;
  
  // Extract sentiment distribution if available, otherwise fallback
  const distribution = results.sentiment_distribution || [40, 20, 10, 30, 60, 80, 50, 20, 10, 5];
  const emergentNarratives = results.emergent_narratives || [
    { tag: "DOMINANT", text: "Supply chain constraints are already priced in, expecting margin expansion in Q4.", percentage: 64 },
    { tag: "CONTRARIAN", text: "Institutional rotation away from tech could trigger a 15% correction regardless of earnings.", percentage: 22 },
    { tag: "EMERGING", text: "Regulatory headwinds in the EU might be underestimated by retail agents.", percentage: 14 }
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="p-8 bg-white/5 border border-white/10 rounded-2xl">
          <h3 className="text-xl font-bold mb-6">Agent Sentiment Distribution</h3>
          <div className="flex items-end gap-2 h-64">
            {distribution.map((h: number, i: number) => (
              <motion.div
                key={i}
                initial={{ height: 0 }}
                animate={{ height: `${h}%` }}
                transition={{ delay: i * 0.05, duration: 0.5 }}
                className={`flex-1 rounded-t-sm ${
                  i < distribution.length * 0.3 ? 'bg-red-500/50' : i < distribution.length * 0.7 ? 'bg-yellow-500/50' : 'bg-green-500/50'
                }`}
              />
            ))}
          </div>
          <div className="flex justify-between mt-4 text-xs text-gray-500 uppercase tracking-widest">
            <span>Bearish</span>
            <span>Neutral</span>
            <span>Bullish</span>
          </div>
        </div>

        <div className="p-8 bg-white/5 border border-white/10 rounded-2xl">
          <h3 className="text-xl font-bold mb-6">Emergent Narratives</h3>
          <div className="space-y-4">
            {emergentNarratives.map((n: any, i: number) => (
              <NarrativeItem 
                key={i}
                tag={n.tag} 
                text={n.text} 
                percentage={n.percentage}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function NarrativeItem({ tag, text, percentage }: { key?: string | number, tag: string, text: string, percentage: number }) {
  return (
    <div className="p-4 bg-white/5 border border-white/10 rounded-xl space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-[10px] font-bold bg-white/10 text-white px-2 py-0.5 rounded tracking-tighter">
          {tag}
        </span>
        <span className="text-xs font-bold text-gray-500">{percentage}% Agreement</span>
      </div>
      <p className="text-sm text-gray-300">"{text}"</p>
    </div>
  );
}
