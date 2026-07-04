import { ResearchWizard } from "@/components/research/ResearchWizard";

export default function NewResearchPage() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">New Research</h1>
        <p className="text-gray-400">
          Initialize a new multi-agent research pipeline.
        </p>
      </div>
      
      <ResearchWizard />
    </div>
  );
}
