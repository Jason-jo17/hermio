// hooks/useResearch.ts
"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useResearchStore } from "@/store/research";

export function useResearch() {
  const queryClient = useQueryClient();
  const { setCurrentReport } = useResearchStore();

  const createResearch = useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch("/api/research/create", {
        method: "POST",
        body: JSON.stringify(data),
      });
      return res.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["research"] });
      setCurrentReport(data);
    },
  });

  return {
    createResearch,
  };
}
