// src/components/research/BacktestResults.tsx
"use client";

import React from "react";
import { EquityCurve } from "@/components/charts/EquityCurve";

interface BacktestResultsProps {
  results: any;
}

export function BacktestResults({ results }: BacktestResultsProps): React.ReactElement {
  if (!results) return <div>No backtest data available.</div>;
  
  // Format the values, handling potential missing data
  const sharpe = results.sharpe ? results.sharpe.toFixed(2) : "N/A";
  const drawdown = results.max_drawdown ? `${(results.max_drawdown * 100).toFixed(1)}%` : "N/A";
  const totalReturn = results.total_return ? `${(results.total_return * 100).toFixed(1)}%` : "N/A";
  const winRate = results.win_rate ? `${(results.win_rate * 100).toFixed(0)}%` : "N/A";
  const curveData = results.equity_curve || [];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <MetricCard label="Sharpe Ratio" value={sharpe} subValue="Risk-Adjusted" color="text-green-400" />
        <MetricCard label="Max Drawdown" value={drawdown} subValue="Historical" color="text-red-400" />
        <MetricCard label="Total Return" value={totalReturn} subValue="Period" color="text-green-400" />
        <MetricCard label="Win Rate" value={winRate} subValue="Accuracy" color="text-blue-400" />
      </div>

      <div className="p-8 bg-white/5 border border-white/10 rounded-2xl">
        <h3 className="text-xl font-bold mb-8 tracking-tight">Equity Curve (Walk-Forward)</h3>
        {curveData.length > 0 ? (
          <EquityCurve data={curveData} />
        ) : (
          <p className="text-gray-500">No equity curve data provided.</p>
        )}
      </div>
    </div>
  );
}

function MetricCard({ label, value, subValue, color }: { label: string, value: string, subValue: string, color: string }) {
  return (
    <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
      <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">{label}</p>
      <p className={`text-3xl font-bold ${color}`}>{value}</p>
      <p className="text-xs text-gray-500 mt-1">{subValue}</p>
    </div>
  );
}
