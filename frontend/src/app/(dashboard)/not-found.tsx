import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";

export default function DashboardNotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6 text-center animate-in fade-in zoom-in duration-500">
      <div className="w-16 h-16 bg-tactical-blue/10 text-tactical-blue flex items-center justify-center rounded-full">
        <Search className="w-8 h-8" />
      </div>
      
      <div className="space-y-2">
        <h2 className="text-2xl font-bold tracking-tight">Resource Not Found</h2>
        <p className="text-gray-400 max-w-md mx-auto">
          We couldn't find the page or resource you were looking for. It might have been deleted, or the URL may be incorrect.
        </p>
      </div>

      <div className="flex gap-4">
        <Link href="/research">
          <Button variant="default">Back to Research</Button>
        </Link>
      </div>
    </div>
  );
}
