// src/app/(dashboard)/compliance/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function CompliancePage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLog, setSelectedLog] = useState<any | null>(null);

  useEffect(() => {
    async function fetchLogs() {
      try {
        const res = await fetch("/api/compliance/list");
        if (res.ok) {
          const data = await res.json();
          setLogs(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchLogs();
  }, []);

  return (
    <div className="space-y-8 max-w-6xl mx-auto p-4">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
          Compliance Audit Trail
        </h1>
        <p className="text-gray-400">
          Immutable logs of all research and investment decisions across regulatory jurisdictions.
        </p>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden backdrop-blur-md">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white/5 border-b border-white/10">
              <th className="p-4 text-xs font-bold uppercase tracking-wider text-gray-500">Timestamp</th>
              <th className="p-4 text-xs font-bold uppercase tracking-wider text-gray-500">Resource</th>
              <th className="p-4 text-xs font-bold uppercase tracking-wider text-gray-500">Jurisdiction</th>
              <th className="p-4 text-xs font-bold uppercase tracking-wider text-gray-500">Status</th>
              <th className="p-4 text-xs font-bold uppercase tracking-wider text-gray-500">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-gray-500">
                  <span className="inline-block w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
                </td>
              </tr>
            ) : logs.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-gray-500">
                  No compliance log records found. Perform stock research to generate logs.
                </td>
              </tr>
            ) : (
              logs.map((log) => {
                const results = log.checks_json;
                const passed = results?.passed ?? true;
                return (
                  <tr key={log.id} className="hover:bg-white/5 transition-colors">
                    <td className="p-4 text-sm text-gray-400">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col">
                        <span className="font-medium capitalize">
                          {log.resource_type.replace("_", " ")}
                        </span>
                        <span className="text-xs text-gray-500">ID: {log.resource_id}</span>
                      </div>
                    </td>
                    <td className="p-4 text-sm font-semibold text-gray-300">
                      {log.jurisdiction} ({log.rule_pack_version})
                    </td>
                    <td className="p-4">
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-bold uppercase tracking-wider ${
                          passed
                            ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                            : "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                        }`}
                      >
                        {passed ? "Passed" : "Flagged"}
                      </span>
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => setSelectedLog(log)}
                        className="text-xs text-blue-400 hover:text-blue-300 hover:underline font-bold transition-all cursor-pointer"
                      >
                        View Audit Log
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Audit Detail Modal */}
      <AnimatePresence>
        {selectedLog && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#0f0f0f] border border-white/10 w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
                <div>
                  <h3 className="font-bold text-lg text-white">Compliance Log Details</h3>
                  <p className="text-xs text-gray-400">ID: {selectedLog.id}</p>
                </div>
                <button
                  onClick={() => setSelectedLog(null)}
                  className="text-gray-400 hover:text-white font-bold text-xl cursor-pointer"
                >
                  &times;
                </button>
              </div>

              <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="block text-gray-500 text-xs uppercase font-semibold">Resource Type</span>
                    <span className="text-white capitalize">{selectedLog.resource_type.replace("_", " ")}</span>
                  </div>
                  <div>
                    <span className="block text-gray-500 text-xs uppercase font-semibold">Resource ID</span>
                    <span className="text-white font-mono">{selectedLog.resource_id}</span>
                  </div>
                  <div>
                    <span className="block text-gray-500 text-xs uppercase font-semibold">Jurisdiction</span>
                    <span className="text-white">{selectedLog.jurisdiction}</span>
                  </div>
                  <div>
                    <span className="block text-gray-500 text-xs uppercase font-semibold">Rule Pack Version</span>
                    <span className="text-white">{selectedLog.rule_pack_version}</span>
                  </div>
                  <div>
                    <span className="block text-gray-500 text-xs uppercase font-semibold">LLM Evaluator</span>
                    <span className="text-white">{selectedLog.llm_model_version || "N/A"}</span>
                  </div>
                  <div>
                    <span className="block text-gray-500 text-xs uppercase font-semibold">Timestamp</span>
                    <span className="text-white">{new Date(selectedLog.created_at).toLocaleString()}</span>
                  </div>
                </div>

                <div className="border-t border-white/10 pt-4">
                  <h4 className="font-bold text-sm text-gray-300 mb-2">Audit Check Results</h4>
                  <div className="space-y-3">
                    {selectedLog.checks_json.errors && selectedLog.checks_json.errors.length > 0 ? (
                      selectedLog.checks_json.errors.map((err: any, idx: number) => (
                        <div key={idx} className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg text-sm flex gap-3">
                          <span className="font-bold text-rose-500">{err.rule_id}:</span>
                          <span>{err.message}</span>
                        </div>
                      ))
                    ) : null}

                    {selectedLog.checks_json.warnings && selectedLog.checks_json.warnings.length > 0 ? (
                      selectedLog.checks_json.warnings.map((warn: any, idx: number) => (
                        <div key={idx} className="p-3.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-lg text-sm flex gap-3">
                          <span className="font-bold text-amber-500">{warn.rule_id}:</span>
                          <span>{warn.message}</span>
                        </div>
                      ))
                    ) : null}

                    {(!selectedLog.checks_json.errors || selectedLog.checks_json.errors.length === 0) &&
                     (!selectedLog.checks_json.warnings || selectedLog.checks_json.warnings.length === 0) ? (
                      <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg text-sm">
                        All compliance rules passed successfully.
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="p-4 bg-white/5 border-t border-white/10 flex justify-end">
                <button
                  onClick={() => setSelectedLog(null)}
                  className="px-5 py-2 text-sm rounded-lg bg-white text-black font-semibold hover:bg-gray-200 cursor-pointer transition-all"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
