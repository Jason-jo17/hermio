"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { EquityCurve } from "@/components/charts/EquityCurve";
import { ComplianceAudit } from "@/components/research/ComplianceAudit";
import { SimulationHeatmap } from "@/components/research/SimulationHeatmap";
import { useAppStore } from "@/store/app";

const steps = [
  { id: "input", title: "Stock Research" },
  { id: "thesis", title: "Investment Thesis" },
  { id: "compliance", title: "Compliance" },
  { id: "backtest", title: "Backtest" },
  { id: "simulation", title: "Simulation" },
];

export function ResearchWizard(): React.ReactElement {
  const [currentStep, setCurrentStep] = useState(0);
  const [ticker, setTicker] = useState("");
  const [question, setQuestion] = useState("");
  const [reportId, setReportId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [loadingMessage, setLoadingMessage] = useState("Fetching SEC filings and latest news...");
  const { jurisdiction } = useAppStore();

  const startResearch = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/research/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticker,
          exchange: "NASDAQ",
          jurisdiction,
          research_question: question,
        }),
      });
      const { research_report_id } = await res.json();
      setReportId(research_report_id);
      setCurrentStep(1);
      await runThesis(research_report_id);
    } catch (error) {
      console.error("Research start error:", error);
    } finally {
      setLoading(false);
    }
  };

  const runThesis = async (id: string) => {
    setLoading(true);
    const messages = ["Fetching SEC filings...", "Reading earnings calls...", "Synthesizing thesis...", "Finalizing output..."];
    let i = 0;
    const interval = setInterval(() => {
      setLoadingMessage(messages[i]);
      i = (i + 1) % messages.length;
    }, 3000);

    try {
      const res = await fetch(`/api/research/${id}/thesis`, { method: "POST" });
      const thesis = await res.json();
      setData((prev: any) => ({ ...prev, thesis }));
      setCurrentStep(2);
      await runCompliance(id);
    } catch (error) {
      console.error("Thesis error:", error);
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  const runCompliance = async (id: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/research/${id}/compliance`, { method: "POST" });
      const compliance = await res.json();
      setData((prev: any) => ({ ...prev, compliance }));
      setCurrentStep(3);
      await runBacktest(id);
    } catch (error) {
      console.error("Compliance error:", error);
    } finally {
      setLoading(false);
    }
  };

  const runBacktest = async (id: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/research/${id}/backtest`, { method: "POST" });
      const backtest = await res.json();
      setData((prev: any) => ({ ...prev, backtest }));
      setCurrentStep(4);
      await runSimulation(id);
    } catch (error) {
      console.error("Backtest error:", error);
    } finally {
      setLoading(false);
    }
  };

  const runSimulation = async (id: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/research/${id}/simulate`, { method: "POST" });
      const simulation = await res.json();
      setData((prev: any) => ({ ...prev, simulation }));
    } catch (error) {
      console.error("Simulation error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-tactical-glass border border-tactical-border rounded-2xl backdrop-blur-xl">
      <div className="flex justify-between mb-8 overflow-x-auto pb-4">
        {steps.map((step, index) => (
          <div
            key={step.id}
            className={`flex flex-col items-center gap-2 min-w-[100px] ${
              index <= currentStep ? "text-white" : "text-gray-500"
            }`}
          >
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors ${
                index <= currentStep
                  ? "bg-white text-black border-white"
                  : "border-gray-500"
              }`}
            >
              {index + 1}
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-center">
              {step.title}
            </span>
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="min-h-[400px]"
        >
          {currentStep === 0 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">What are we researching today?</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Stock Ticker
                  </label>
                  <input
                    type="text"
                    value={ticker}
                    onChange={(e: any) => setTicker(e.target.value.toUpperCase())}
                    placeholder="e.g. AAPL, TSLA, RELIANCE.NS"
                    className="w-full bg-tactical-glass border border-tactical-border rounded-lg p-4 text-xl font-bold focus:outline-none focus:ring-2 focus:ring-white/20"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Research Question
                  </label>
                  <textarea
                    value={question}
                    onChange={(e: any) => setQuestion(e.target.value)}
                    placeholder="e.g. Is Apple overvalued at current prices?"
                    className="w-full bg-tactical-glass border border-tactical-border rounded-lg p-4 h-32 focus:outline-none focus:ring-2 focus:ring-white/20"
                  />
                </div>
              </div>
            </div>
          )}

          {currentStep === 1 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">Analyzing {ticker}...</h2>
              <div className="p-6 bg-tactical-glass rounded-xl border border-tactical-border space-y-4">
                <div className="animate-pulse flex space-x-4">
                  <div className="flex-1 space-y-4 py-1">
                    <div className="h-4 bg-white/10 rounded w-3/4"></div>
                    <div className="space-y-2">
                      <div className="h-4 bg-white/10 rounded"></div>
                      <div className="h-4 bg-white/10 rounded w-5/6"></div>
                    </div>
                  </div>
                </div>
                <p className="text-gray-400 italic">
                  Hermes Agent: {loadingMessage}
                </p>
              </div>
            </div>
          )}

          {currentStep === 2 && data?.thesis && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">Investment Thesis: {ticker}</h2>
              <div className="p-6 bg-tactical-glass rounded-xl border border-tactical-border space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-tactical-emerald mb-2">Summary</h3>
                  <p className="text-gray-300 leading-relaxed">{data.thesis.summary}</p>
                </div>
                <div className="grid grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-md font-bold text-tactical-blue mb-2">Catalysts</h3>
                    <ul className="list-disc list-inside text-gray-400 space-y-1">
                      {data.thesis.catalysts.map((c: string, i: number) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-md font-bold text-tactical-red mb-2">Risks</h3>
                    <ul className="list-disc list-inside text-gray-400 space-y-1">
                      {data.thesis.risks.map((r: string, i: number) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="flex items-center justify-between p-4 bg-tactical-glass rounded-lg border border-tactical-border">
                  <div className="text-sm font-medium text-gray-400">Recommendation</div>
                  <div className={`text-xl font-black ${
                    data.thesis.action === 'BUY' ? 'text-tactical-emerald' : 
                    data.thesis.action === 'SELL' ? 'text-tactical-red' : 'text-tactical-amber'
                  }`}>
                    {data.thesis.action}
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentStep === 3 && data?.compliance && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">Compliance Verification</h2>
              <ComplianceAudit results={data.compliance} />
            </div>
          )}

          {currentStep === 4 && data?.backtest && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">Backtest Results</h2>
              <div className="grid grid-cols-4 gap-4">
                {[
                  { label: "Sharpe Ratio", value: data.backtest.sharpe.toFixed(2) },
                  { label: "DSR", value: data.backtest.dsr.toFixed(2) },
                  { label: "Total Return", value: `${(data.backtest.total_return * 100).toFixed(1)}%` },
                  { label: "Win Rate", value: `${(data.backtest.win_rate * 100).toFixed(1)}%` },
                ].map((stat, i) => (
                  <div key={i} className="p-4 bg-tactical-glass border border-tactical-border rounded-xl">
                    <div className="text-xs text-gray-400 uppercase">{stat.label}</div>
                    <div className="text-2xl font-bold text-white">{stat.value}</div>
                  </div>
                ))}
              </div>
              <div className="p-6 bg-tactical-glass border border-tactical-border rounded-xl">
                <EquityCurve data={data.backtest.equity_curve || []} />
              </div>
              {data.simulation && (
                <div className="mt-8 pt-8 border-t border-tactical-border">
                  <h2 className="text-2xl font-bold mb-6">Crowd Rehearsal (MiroFish)</h2>
                  <SimulationHeatmap data={data.simulation} />
                </div>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="flex justify-between mt-8 pt-8 border-t border-tactical-border">
        <button
          onClick={() => setCurrentStep(prev => Math.max(0, prev - 1))}
          disabled={currentStep === 0 || loading}
          className="px-6 py-2 rounded-lg border border-tactical-border hover:bg-tactical-glass disabled:opacity-50 cursor-pointer transition-all"
        >
          Back
        </button>
        <button
          onClick={currentStep === 0 ? startResearch : () => {}}
          disabled={loading || (currentStep === 0 && !ticker)}
          className="px-6 py-2 rounded-lg bg-white text-black font-bold hover:bg-gray-200 cursor-pointer transition-all disabled:opacity-50"
        >
          {loading ? "Processing..." : currentStep === 0 ? "Analyze Stock" : "Continue"}
        </button>
      </div>
    </div>
  );
}
