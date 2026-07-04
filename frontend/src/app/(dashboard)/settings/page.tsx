"use client";

import React, { useState, useEffect } from "react";

export default function SettingsPage() {
  const [jurisdiction, setJurisdiction] = useState("US");
  const [complianceTier, setComplianceTier] = useState("retail");
  const [subscriptionTier, setSubscriptionTier] = useState("free");
  
  const [alpacaKey, setAlpacaKey] = useState("");
  const [alpacaSecret, setAlpacaSecret] = useState("");
  const [zerodhaKey, setZerodhaKey] = useState("");
  const [zerodhaSecret, setZerodhaSecret] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await fetch("/api/settings");
        if (res.ok) {
          const data = await res.json();
          setJurisdiction(data.jurisdiction || "US");
          setComplianceTier(data.compliance_tier || "retail");
          setSubscriptionTier(data.subscription_tier || "free");
          
          if (data.broker_keys) {
            setAlpacaKey(data.broker_keys.alpaca_api_key || "");
            setAlpacaSecret(data.broker_keys.alpaca_secret_key || "");
            setZerodhaKey(data.broker_keys.zerodha_api_key || "");
            setZerodhaSecret(data.broker_keys.zerodha_api_secret || "");
          }
        }
      } catch (err) {
        console.error("Failed to load settings:", err);
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg("");
    setErrorMsg("");

    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jurisdiction,
          compliance_tier: complianceTier,
          subscription_tier: subscriptionTier,
          broker_keys: {
            alpaca_api_key: alpacaKey,
            alpaca_secret_key: alpacaSecret,
            zerodha_api_key: zerodhaKey,
            zerodha_api_secret: zerodhaSecret
          }
        })
      });

      if (res.ok) {
        setSuccessMsg("Settings saved successfully.");
      } else {
        const errData = await res.json();
        setErrorMsg(errData.error || "Failed to save settings.");
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("An unexpected error occurred.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <span className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 p-4">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
          User Settings & Keys
        </h1>
        <p className="text-gray-400">
          Manage your broker API keys, subscription levels, and default jurisdiction rules.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {successMsg && (
          <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-sm font-semibold">
            {successMsg}
          </div>
        )}
        {errorMsg && (
          <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-sm font-semibold">
            {errorMsg}
          </div>
        )}

        {/* Global Configuration */}
        <div className="p-6 bg-white/5 border border-white/10 rounded-2xl space-y-4 backdrop-blur-md">
          <h2 className="text-xl font-bold text-white mb-2">Rule Configurations</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label htmlFor="jurisdiction" className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">
                Default Jurisdiction
              </label>
              <select
                id="jurisdiction"
                title="Default Jurisdiction"
                value={jurisdiction}
                onChange={(e: any) => setJurisdiction(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-white/20 transition-all cursor-pointer"
              >
                <option value="US" className="bg-[#0f0f0f]">US (SEC/FINRA)</option>
                <option value="India" className="bg-[#0f0f0f]">India (SEBI)</option>
                <option value="EU" className="bg-[#0f0f0f]">EU (ESMA)</option>
              </select>
            </div>

            <div>
              <label htmlFor="compliance-tier" className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">
                Compliance Tier
              </label>
              <select
                id="compliance-tier"
                title="Compliance Tier"
                value={complianceTier}
                onChange={(e: any) => setComplianceTier(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-white/20 transition-all cursor-pointer"
              >
                <option value="retail" className="bg-[#0f0f0f]">Retail Investor</option>
                <option value="ria" className="bg-[#0f0f0f]">Registered Investment Advisor (RIA)</option>
                <option value="ia" className="bg-[#0f0f0f]">Investment Adviser (IA)</option>
                <option value="mifid" className="bg-[#0f0f0f]">MiFID II Firm</option>
              </select>
            </div>

            <div>
              <label htmlFor="subscription-tier" className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">
                Subscription Plan
              </label>
              <select
                id="subscription-tier"
                title="Subscription Plan"
                value={subscriptionTier}
                onChange={(e: any) => setSubscriptionTier(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-white/20 transition-all cursor-pointer"
              >
                <option value="free" className="bg-[#0f0f0f]">Free Tier</option>
                <option value="pro" className="bg-[#0f0f0f]">Pro Analyst</option>
                <option value="enterprise" className="bg-[#0f0f0f]">Enterprise Firm</option>
              </select>
            </div>
          </div>
        </div>

        {/* Broker Credentials */}
        <div className="p-6 bg-white/5 border border-white/10 rounded-2xl space-y-6 backdrop-blur-md">
          <h2 className="text-xl font-bold text-white mb-2">Broker API Connections</h2>

          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-300 border-b border-white/10 pb-2">
              Alpaca Credentials (US Markets)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">
                  Alpaca API Key
                </label>
                <input
                  type="text"
                  value={alpacaKey}
                  onChange={(e: any) => setAlpacaKey(e.target.value)}
                  placeholder="e.g. PKXXXXX..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-white/20 transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">
                  Alpaca Secret Key
                </label>
                <input
                  type="password"
                  value={alpacaSecret}
                  onChange={(e: any) => setAlpacaSecret(e.target.value)}
                  placeholder="••••••••••••••••"
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-white/20 transition-all"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-4">
            <h3 className="text-sm font-semibold text-gray-300 border-b border-white/10 pb-2">
              Zerodha Kite Credentials (Indian Markets)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">
                  Kite API Key
                </label>
                <input
                  type="text"
                  value={zerodhaKey}
                  onChange={(e: any) => setZerodhaKey(e.target.value)}
                  placeholder="e.g. kite_key..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-white/20 transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">
                  Kite Secret
                </label>
                <input
                  type="password"
                  value={zerodhaSecret}
                  onChange={(e: any) => setZerodhaSecret(e.target.value)}
                  placeholder="••••••••••••••••"
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-white/20 transition-all"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-3 rounded-xl bg-white text-black font-bold hover:bg-gray-200 transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(255,255,255,0.1)]"
          >
            {saving ? (
              <span className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin"></span>
            ) : (
              "Save Changes"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
