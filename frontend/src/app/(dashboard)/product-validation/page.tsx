// src/app/(dashboard)/product-validation/page.tsx
"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";

export default function ProductValidationPage() {
  const [productName, setProductName] = useState("");
  const [hypothesis, setHypothesis] = useState("");

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Product Validation</h1>
        <p className="text-gray-400">
          Validate product-market fit using calibrated multi-agent simulations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6 bg-white/5 border border-white/10 p-8 rounded-2xl">
          <h2 className="text-xl font-bold">New Validation Campaign</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Product Name
              </label>
              <input
                type="text"
                value={productName}
                onChange={(e: any) => setProductName(e.target.value)}
                placeholder="e.g. NeoTrade Pro"
                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-white/20"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Hypothesis
              </label>
              <textarea
                value={hypothesis}
                onChange={(e: any) => setHypothesis(e.target.value)}
                placeholder="e.g. Professional traders in India will pay $50/mo for real-time sentiment analysis."
                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 h-32 focus:outline-none focus:ring-2 focus:ring-white/20"
              />
            </div>
            <button className="w-full py-3 rounded-lg bg-white text-black font-bold hover:bg-gray-200 transition-all">
              Launch Simulation
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-xl font-bold">Active Simulations</h2>
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="p-6 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-between">
                <div>
                  <h3 className="font-bold">AlphaScribe AI</h3>
                  <p className="text-sm text-gray-500">5,000 agents • Round 12/30</p>
                </div>
                <div className="w-32 h-2 bg-white/10 rounded-full overflow-hidden">
                  <div className="w-1/2 h-full bg-blue-500"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
