// @ts-ignore
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createServerSupabase } from "@/lib/db/supabase-server";
import { BacktestResults } from "@/components/research/BacktestResults";
import { SimulationDashboard } from "@/components/research/SimulationDashboard";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default async function ResearchResultsPage({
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
          <h1 className="text-3xl font-bold tracking-tight">Analysis Results: {report.ticker}</h1>
          <p className="text-gray-400">
            {report.research_question}
          </p>
        </div>
        
        <div className="flex gap-4">
          <Button variant="outline" asChild>
            <Link href={`/research/${report.id}`}>Back to Thesis</Link>
          </Button>
        </div>
      </div>

      <Tabs defaultValue="backtest" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
          <TabsTrigger value="backtest">Backtest Results</TabsTrigger>
          <TabsTrigger value="simulation">Swarm Simulation</TabsTrigger>
        </TabsList>
        
        <TabsContent value="backtest" className="mt-6">
          {report.backtest_status === "running" ? (
             <div className="p-12 text-center border border-dashed border-white/20 rounded-xl bg-white/5">
                <div className="w-8 h-8 border-4 border-t-white border-white/20 rounded-full animate-spin mx-auto mb-4"></div>
                <h3 className="text-xl font-medium mb-2">Running Vectorbt Backtest...</h3>
                <p className="text-gray-400">Simulating historical performance based on thesis signals.</p>
             </div>
          ) : report.backtest_status === "failed" ? (
             <div className="p-8 text-center border border-red-500/20 rounded-xl bg-red-500/10 text-red-400">
               <p>Backtest execution failed.</p>
             </div>
          ) : report.backtest_status === "completed" && report.backtest_results_json ? (
             <BacktestResults results={report.backtest_results_json} />
          ) : (
             <div className="p-8 text-center border border-white/20 rounded-xl bg-white/5 text-gray-400">
               <p>Backtest not started.</p>
             </div>
          )}
        </TabsContent>
        
        <TabsContent value="simulation" className="mt-6">
          {report.simulation_status === "running" ? (
             <div className="p-12 text-center border border-dashed border-white/20 rounded-xl bg-white/5">
                <div className="w-8 h-8 border-4 border-t-white border-white/20 rounded-full animate-spin mx-auto mb-4"></div>
                <h3 className="text-xl font-medium mb-2">Running MiroFish Swarm Simulation...</h3>
                <p className="text-gray-400">Simulating market sentiment across thousands of AI personas.</p>
             </div>
          ) : report.simulation_status === "failed" ? (
             <div className="p-8 text-center border border-red-500/20 rounded-xl bg-red-500/10 text-red-400">
               <p>Simulation execution failed.</p>
             </div>
          ) : report.simulation_status === "completed" && report.simulation_results_json ? (
             <SimulationDashboard results={report.simulation_results_json} />
          ) : (
             <div className="p-8 text-center border border-white/20 rounded-xl bg-white/5 text-gray-400">
               <p>Simulation not started.</p>
             </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
