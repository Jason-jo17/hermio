import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { report_id, results, error, status } = body;

    if (!report_id) {
      return NextResponse.json({ error: "Missing report_id" }, { status: 400 });
    }

    if (status === "completed") {
      await prisma.researchReport.update({
        where: { id: report_id },
        data: {
          backtest_status: "completed",
          backtest_results_json: results,
          completed_at: new Date(),
        },
      });
    } else {
      await prisma.researchReport.update({
        where: { id: report_id },
        data: {
          backtest_status: "failed",
        },
      });
      console.error("Backtest failed in worker:", error);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
