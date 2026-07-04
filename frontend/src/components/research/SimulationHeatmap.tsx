"use client";

import React from "react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Users, TrendingUp, Zap } from "lucide-react";

interface SimulationHeatmapProps {
  data: {
    sentiment_timeline: number[];
    emergent_themes: string[];
    coalitions: string[];
    personas: any[];
  };
}

export function SimulationHeatmap({ data }: SimulationHeatmapProps): React.ReactElement {
  const chartData = data.sentiment_timeline.map((val, i) => ({
    round: i + 1,
    sentiment: val * 100
  }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-6">
        <div className="p-6 bg-tactical-glass border border-tactical-border rounded-2xl">
          <div className="flex items-center gap-2 text-gray-500 mb-4">
            <Users className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-widest">Active Coalitions</span>
          </div>
          <div className="space-y-2">
            {data.coalitions.map((c, i) => (
              <div key={i} className="px-3 py-1 bg-white/5 border border-white/10 rounded text-sm font-medium">
                {c}
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 bg-tactical-glass border border-tactical-border rounded-2xl col-span-2">
          <div className="flex items-center gap-2 text-gray-500 mb-4">
            <TrendingUp className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-widest">Swarm Sentiment Timeline</span>
          </div>
          <div className="h-32 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="simGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--tactical-emerald)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--tactical-emerald)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area 
                  type="monotone" 
                  dataKey="sentiment" 
                  stroke="var(--tactical-emerald)" 
                  fill="url(#simGradient)" 
                  strokeWidth={2}
                />
                <XAxis hide dataKey="round" />
                <YAxis hide domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--tactical-gray)', border: 'none', borderRadius: '8px' }}
                  labelStyle={{ display: 'none' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="p-6 bg-tactical-glass border border-tactical-border rounded-2xl">
        <div className="flex items-center gap-2 text-gray-500 mb-6">
          <Zap className="w-4 h-4" />
          <span className="text-xs font-bold uppercase tracking-widest">Emergent Social Themes</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {data.emergent_themes.map((theme, i) => (
            <div key={i} className="p-4 bg-white/5 border border-white/10 rounded-xl text-center">
              <p className="text-sm font-bold text-white mb-1">#{theme.replace(/\s+/g, '')}</p>
              <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                <div 
                  className={`bg-tactical-blue h-full ${['w-[30%]', 'w-[45%]', 'w-[60%]', 'w-[75%]', 'w-[90%]'][i] || 'w-full'}`} 
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
