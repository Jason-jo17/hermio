import { NextResponse } from "next/server";
import { createResearchGraph } from "@/lib/langgraph/research-graph";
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
    
    // 2. Update status to generating
    await prisma.researchReport.update({
      where: { id },
      data: { thesis_status: "generating" }
    });

    // 3. Generate thesis using ResearchGraph
    const graph = createResearchGraph();
    const result = await graph.run({
      ticker: report.ticker,
      research_question: report.research_question,
    });
    const thesis = result.spec;
    
    // 4. Update DB with results
    const updatedReport = await prisma.researchReport.update({
      where: { id },
      data: { 
        thesis_status: "generated",
        thesis_text: thesis.summary,
        thesis_json: thesis as any,
        thesis_llm_model: "claude-3-5-sonnet-latest"
      }
    });
    
    return NextResponse.json(updatedReport);
  } catch (error) {
    console.error("Thesis generation error:", error);
    return NextResponse.json({ error: "Failed to generate thesis" }, { status: 500 });
  }
}
