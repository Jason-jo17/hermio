import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LineChart, Search } from "lucide-react";

export const dynamic = 'force-dynamic';

export default async function PortfolioDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  // Wait for params in Next.js 15
  const resolvedParams = await params;
  
  const portfolio = await prisma.portfolio.findUnique({
    where: { id: resolvedParams.id },
  });

  if (!portfolio) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6 text-center">
        <div className="w-16 h-16 bg-tactical-blue/10 text-tactical-blue flex items-center justify-center rounded-full">
          <Search className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight">Portfolio Not Found</h2>
        <Link href="/portfolio">
          <Button variant="default">Back to Portfolios</Button>
        </Link>
      </div>
    );
  }

  // Parse the JSON structure
  const tickers = Array.isArray(portfolio.tickers_json) ? portfolio.tickers_json : [];

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Link href="/portfolio">
          <Button variant="ghost" size="icon" className="rounded-full">
            <span className="text-xl">&larr;</span>
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{portfolio.name}</h1>
          <p className="text-gray-400">Jurisdiction: {portfolio.jurisdiction}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <div className="p-6 bg-tactical-glass border border-tactical-border rounded-xl">
            <h2 className="text-xl font-bold mb-4">Assets ({tickers.length})</h2>
            <div className="space-y-2">
              {tickers.length > 0 ? (
                tickers.map((asset: any, idx: number) => (
                  <div key={idx} className="flex justify-between p-3 bg-white/5 rounded-lg border border-white/5">
                    <span className="font-bold">{asset.ticker}</span>
                    <span className="text-gray-400">{asset.weight}%</span>
                  </div>
                ))
              ) : (
                <div className="text-gray-500 italic">No assets defined in this portfolio.</div>
              )}
            </div>
          </div>

          <div className="p-6 bg-tactical-glass border border-tactical-border rounded-xl">
            <h2 className="text-xl font-bold mb-4">Optimization Results</h2>
            {portfolio.optimization_status === 'completed' ? (
              <div className="text-gray-300">
                Optimization completed using {portfolio.optimization_method}.
                {/* Render results here in future */}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <LineChart className="w-12 h-12 text-gray-500 mb-4" />
                <p className="text-gray-400 mb-4">This portfolio hasn't been optimized yet.</p>
                <Button>Run Optimization</Button>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="p-6 bg-tactical-glass border border-tactical-border rounded-xl">
            <h2 className="text-lg font-bold mb-4">Status</h2>
            <div className="space-y-4 text-sm">
              <div className="flex justify-between border-b border-white/5 pb-2">
                <span className="text-gray-400">Optimization</span>
                <span className="font-bold capitalize">{portfolio.optimization_status}</span>
              </div>
              <div className="flex justify-between border-b border-white/5 pb-2">
                <span className="text-gray-400">Stress Test</span>
                <span className="font-bold capitalize">{portfolio.stress_test_status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Created</span>
                <span className="font-bold">{new Date(portfolio.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
