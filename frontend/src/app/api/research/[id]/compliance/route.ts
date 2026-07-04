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
    
    // 1. Fetch report
    const report = await prisma.researchReport.findUnique({
      where: { id }
    });

    if (!report) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }
    
    // 2. Call Compliance worker
    const spec = {
      jurisdiction: report.jurisdiction,
      content: report.thesis_text || report.research_question,
      resource_type: "research_report"
    };
    
    const workerUrl = process.env.COMPLIANCE_WORKER_URL || "http://compliance-worker:8003";
    const res = await fetch(`${workerUrl}/check`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(spec),
    });
    
    if (!res.ok) {
      throw new Error(`Compliance check failed: ${res.statusText}`);
    }

    const results = await res.json();
    
    // 3. Update DB and create ComplianceLog in transaction
    await prisma.$transaction([
      prisma.researchReport.update({
        where: { id },
        data: { 
          compliance_status: results.passed ? "passed" : "failed",
          compliance_results_json: results as any
        }
      }),
      prisma.complianceLog.create({
        data: {
          user_id: user.id,
          resource_type: "research_report",
          resource_id: id,
          jurisdiction: report.jurisdiction,
          rule_pack_version: results.rule_pack_version || "2024.1.0",
          checks_json: {
            passed: results.passed,
            errors: results.errors || [],
            warnings: results.warnings || []
          } as any,
          sanctions_screened: false,
          sanctions_hits_json: [] as any,
          llm_model_version: "claude-3-5-sonnet-latest",
        }
      })
    ]);
    
    return NextResponse.json(results);
  } catch (error) {
    console.error("Compliance error:", error);
    return NextResponse.json({ error: "Compliance check failed" }, { status: 500 });
  }
}
