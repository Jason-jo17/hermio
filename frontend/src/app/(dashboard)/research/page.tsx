import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";

export const dynamic = 'force-dynamic';

export default async function ResearchPage() {
  // In a real app with auth, you'd fetch by user_id. 
  // For now we'll fetch all reports.
  const reports = await prisma.researchReport.findMany({
    orderBy: { created_at: 'desc' },
  });

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight">Equity Research</h1>
          <p className="text-gray-400">
            View your historical research pipelines and orchestrated hypotheses.
          </p>
        </div>
        <Link href="/research/new">
          <Button className="gap-2">
            <span className="text-xl font-bold">+</span>
            New Research
          </Button>
        </Link>
      </div>
      
      {reports.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center border border-dashed border-tactical-border rounded-2xl bg-tactical-glass">
          <div className="w-16 h-16 bg-tactical-blue/10 text-tactical-blue flex items-center justify-center rounded-full mb-4">
            <Search className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">No research found</h3>
          <p className="text-gray-400 max-w-sm mb-6">
            You haven't run any AI Analyst research pipelines yet. Start by creating your first stock thesis.
          </p>
          <Link href="/research/new">
            <Button className="gap-2">
              <span className="text-xl font-bold">+</span>
              Analyze Stock
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reports.map((report: any) => (
            <Link key={report.id} href={`/research/${report.id}`}>
              <div className="p-6 bg-tactical-glass border border-tactical-border rounded-2xl hover:border-white/20 transition-all group flex flex-col h-full cursor-pointer">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="font-bold text-xl">{report.ticker}</h3>
                  <span className={`text-xs px-2 py-1 rounded font-bold uppercase tracking-wider ${
                    report.thesis_status === 'completed' || report.thesis_status === 'generated'
                      ? 'bg-tactical-emerald/20 text-tactical-emerald' 
                      : report.thesis_status === 'failed'
                      ? 'bg-tactical-red/20 text-tactical-red'
                      : 'bg-tactical-amber/20 text-tactical-amber'
                  }`}>
                    {report.thesis_status === 'generated' ? 'completed' : report.thesis_status}
                  </span>
                </div>
                <div className="text-sm text-gray-400 mb-6 flex-1 line-clamp-3">
                  {report.research_question || "General equity analysis"}
                </div>
                <div className="flex justify-between items-center text-xs text-gray-500 pt-4 border-t border-tactical-border">
                  <span>{new Date(report.created_at).toLocaleDateString()}</span>
                  <span>{report.exchange}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
