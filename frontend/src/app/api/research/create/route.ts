import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createServerSupabase } from "@/lib/db/supabase-server";

const researchSchema = z.object({
  ticker: z.string().min(1),
  exchange: z.string().min(1),
  jurisdiction: z.enum(["US", "India", "EU"]),
  research_question: z.string().min(10),
});

export async function POST(req: Request) {
  try {
    const supabase = await createServerSupabase();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const validated = researchSchema.parse(body);

    // Ensure the user exists in Prisma
    const dbUser = await prisma.user.upsert({
      where: { email: user.email! },
      update: {},
      create: {
        id: user.id,
        email: user.email!,
        name: user.user_metadata?.full_name || "User",
        jurisdiction: validated.jurisdiction,
      }
    });

    // 2. Create the research report
    const report = await prisma.researchReport.create({
      data: {
        user_id: dbUser.id,
        ticker: validated.ticker,
        exchange: validated.exchange,
        jurisdiction: validated.jurisdiction,
        research_question: validated.research_question,
        thesis_status: "pending",
        backtest_status: "pending",
        simulation_status: "pending",
        compliance_status: "pending",
      }
    });

    return NextResponse.json({
      research_report_id: report.id,
      status: "pending",
    });
  } catch (error) {
    console.error("Research creation error:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: (error as any).errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
