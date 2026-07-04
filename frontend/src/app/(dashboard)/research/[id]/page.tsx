// @ts-ignore
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ThesisDisplay } from "@/components/research/ThesisDisplay";
import { createServerSupabase } from "@/lib/db/supabase-server";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function ResearchReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect("/login");
  }

  const report = await prisma.researchReport.findUnique({
    where: { id, user_id: user.id },
  });

  if (!report) {
    return redirect("/research");
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight">Research: {report.ticker}</h1>
          <p className="text-gray-400">
            {report.research_question}
          </p>
        </div>
        
        <div className="flex gap-4">
          <Button variant="outline" asChild>
            <Link href="/research">Back to Research</Link>
          </Button>
          {report.backtest_status === 'completed' || report.simulation_status === 'completed' ? (
             <Button asChild>
               <Link href={`/research/${report.id}/results`}>View Results</Link>
             </Button>
          ) : null}
        </div>
      </div>

      {report.thesis_status === "pending" || report.thesis_status === "generating" ? (
        <div className="p-12 text-center border border-dashed border-white/20 rounded-xl bg-white/5">
          <div className="w-8 h-8 border-4 border-t-white border-white/20 rounded-full animate-spin mx-auto mb-4"></div>
          <h3 className="text-xl font-medium mb-2">Generating Thesis...</h3>
          <p className="text-gray-400">Our AI analysts are reviewing SEC filings, news, and market data.</p>
        </div>
      ) : report.thesis_status === "generated" && report.thesis_json ? (
        <ThesisDisplay thesis={report.thesis_json as any} />
      ) : (
        <div className="p-8 text-center border border-red-500/20 rounded-xl bg-red-500/10 text-red-400">
          <p>Failed to generate thesis or thesis data is corrupted.</p>
        </div>
      )}
    </div>
  );
}
