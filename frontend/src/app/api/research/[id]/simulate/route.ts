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

    if (!report) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }
    
    // 2. Map report to simulation spec
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || (req.headers.get("origin") || "http://localhost:3000");
    const spec = {
      product_name: `${report.ticker} Thesis Simulation`,
      prd_text: report.thesis_text || report.research_question,
      agents_n: 1000,
      rounds_n: 30,
      report_id: id,
      webhook_url: `${baseUrl}/api/webhook/mirofish`
    };
    
    // 3. Update status
    await prisma.researchReport.update({
      where: { id },
      data: { simulation_status: "running" }
    });

    // 4. Call MiroFish worker (Fire and forget)
    const workerUrl = process.env.MIROFISH_WORKER_URL || "http://127.0.0.1:8002";
    fetch(`${workerUrl}/simulate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(spec),
    }).catch(err => console.error("Failed to trigger mirofish worker:", err));
    
    return NextResponse.json({ status: "running", message: "Simulation started" }, { status: 202 });
  } catch (error) {
    console.error("Simulation error:", error);
    return NextResponse.json({ error: "Simulation failed" }, { status: 500 });
  }
}
