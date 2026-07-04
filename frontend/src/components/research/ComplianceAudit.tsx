"use client";

import React from "react";
import { CheckCircle, AlertTriangle, XCircle, ShieldCheck } from "lucide-react";

interface ComplianceAuditProps {
  results: {
    passed: boolean;
    warnings: { rule_id: string; message: string }[];
    errors: { rule_id: string; message: string }[];
    rule_pack_version: string;
  };
}

export function ComplianceAudit({ results }: ComplianceAuditProps): React.ReactElement {
  return (
    <div className="p-6 bg-tactical-glass border border-tactical-border rounded-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${results.passed ? 'bg-emerald-500/20 text-emerald-500' : 'bg-red-500/20 text-red-500'}`}>
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold">Regulatory Compliance Audit</h3>
            <p className="text-xs text-gray-500">Rule Pack: {results.rule_pack_version}</p>
          </div>
        </div>
        <div className={`px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest ${
          results.passed ? 'bg-emerald-500/20 text-emerald-500' : 'bg-red-500/20 text-red-500'
        }`}>
          {results.passed ? 'PASSED' : 'VIOLATION FOUND'}
        </div>
      </div>

      <div className="space-y-4">
        {results.errors.map((err, i) => (
          <div key={i} className="flex gap-4 p-4 bg-red-500/5 border border-red-500/20 rounded-xl">
            <XCircle className="w-5 h-5 text-red-500 shrink-0" />
            <div>
              <p className="text-sm font-bold text-red-400">{err.rule_id}</p>
              <p className="text-sm text-gray-400">{err.message}</p>
            </div>
          </div>
        ))}

        {results.warnings.map((warn, i) => (
          <div key={i} className="flex gap-4 p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl">
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
            <div>
              <p className="text-sm font-bold text-amber-400">{warn.rule_id}</p>
              <p className="text-sm text-gray-400">{warn.message}</p>
            </div>
          </div>
        ))}

        {results.passed && results.errors.length === 0 && (
          <div className="flex gap-4 p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-xl">
            <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
            <p className="text-sm text-emerald-400 font-medium">
              No regulatory violations detected in the generated investment thesis.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
