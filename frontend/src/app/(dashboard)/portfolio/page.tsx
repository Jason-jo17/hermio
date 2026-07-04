import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Search, LineChart } from "lucide-react";

export const dynamic = 'force-dynamic';

export default async function PortfolioPage() {
  const portfolios = await prisma.portfolio.findMany({
    orderBy: { created_at: 'desc' },
  });

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight">Portfolio Optimization</h1>
          <p className="text-gray-400">
            Riskfolio-Lib powered multi-jurisdictional portfolio analysis.
          </p>
        </div>
        <Link href="/portfolio/new">
          <Button className="gap-2">
            <span className="text-xl font-bold">+</span>
            New Portfolio
          </Button>
        </Link>
      </div>

      {portfolios.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center border border-dashed border-tactical-border rounded-2xl bg-tactical-glass">
          <div className="w-16 h-16 bg-tactical-emerald/10 text-tactical-emerald flex items-center justify-center rounded-full mb-4">
            <Search className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">No portfolios found</h3>
          <p className="text-gray-400 max-w-sm mb-6">
            You haven't constructed any portfolios yet. Start by creating a new portfolio to run optimization and stress tests.
          </p>
          <Link href="/portfolio/new">
            <Button className="gap-2">
              <span className="text-xl font-bold">+</span>
              Create Portfolio
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {portfolios.map((portfolio: any) => (
            <Link key={portfolio.id} href={`/portfolio/${portfolio.id}`}>
              <div className="p-6 bg-tactical-glass border border-tactical-border rounded-2xl hover:border-white/20 transition-all group cursor-pointer flex flex-col h-full">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="font-bold text-lg">{portfolio.name}</h3>
                  <span className={`text-xs px-2 py-1 rounded uppercase tracking-wider font-bold ${
                    portfolio.optimization_status === 'completed'
                      ? 'bg-tactical-emerald/20 text-tactical-emerald'
                      : 'bg-tactical-amber/20 text-tactical-amber'
                  }`}>
                    {portfolio.optimization_status}
                  </span>
                </div>
                
                <div className="space-y-2 text-sm text-gray-400 flex-1">
                  <div className="flex justify-between">
                    <span>Jurisdiction</span>
                    <span className="text-white">{portfolio.jurisdiction}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Assets</span>
                    <span className="text-white">
                      {Array.isArray(portfolio.tickers_json) ? portfolio.tickers_json.length : 0}
                    </span>
                  </div>
                </div>
                
                <div className="mt-6 flex items-center justify-center gap-2 py-2 rounded-lg bg-white/5 border border-white/10 text-sm font-medium hover:bg-white hover:text-black transition-all">
                  <LineChart className="w-4 h-4" /> View Analytics
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
