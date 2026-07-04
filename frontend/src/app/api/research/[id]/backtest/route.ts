import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createServerSupabase } from "@/lib/db/supabase-server";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createServerSupabase();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    
    // 1. Fetch research report from DB
    const report = await prisma.researchReport.findUnique({
      where: { id }
    });

    if (!report || !report.thesis_json) {
      return NextResponse.json({ error: "Thesis not found" }, { status: 404 });
    }

    const thesis = report.thesis_json as any;
    
    // 2. Map thesis spec to backtest spec
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || (req.headers.get("origin") || "http://localhost:3000");
    const backtestSpec = {
      universe: thesis.backtest_spec.universe,
      start_date: "2023-01-01", // Default for now
      end_date: "2024-01-01",   // Default for now
      initial_capital: 100000,
      signals: thesis.backtest_spec.signals,
      engine: "vectorbt",
      report_id: id,
      webhook_url: `${baseUrl}/api/webhook/backtest`
    };
    
    // 3. Update status
    await prisma.researchReport.update({
      where: { id },
      data: { backtest_status: "running" }
    });

    // 4. Call backtest worker (Fire and forget)
    const workerUrl = process.env.BACKTEST_WORKER_URL || "http://127.0.0.1:8001";
    
    // We don't await the final result, just the acknowledgement that it started
    fetch(`${workerUrl}/run-backtest`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(backtestSpec),
    }).catch(err => console.error("Failed to trigger backtest worker:", err));
    
    return NextResponse.json({ status: "running", message: "Backtest started" }, { status: 202 });
  } catch (error) {
    console.error("Backtest error:", error);
    return NextResponse.json({ error: "Backtest execution failed" }, { status: 500 });
  }
}
