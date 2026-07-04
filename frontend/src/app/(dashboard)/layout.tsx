// src/app/(dashboard)/layout.tsx
import { JurisdictionSelector } from "@/components/shared/JurisdictionSelector";
import { Nav } from "@/components/shared/Nav";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen bg-[#0a0a0a]">
      <header className="h-16 border-b border-white/10 flex items-center px-6 justify-between sticky top-0 bg-[#0a0a0a]/80 backdrop-blur-md z-50">
        <div className="flex items-center gap-8">
          <span className="font-bold tracking-tighter text-lg">FINTELLIGENCE AI</span>
          <Nav />
        </div>
        <JurisdictionSelector />
      </header>
      <main className="flex-1 p-6">
        {children}
      </main>
    </div>
  );
}
