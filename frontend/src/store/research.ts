// store/research.ts
import { create } from 'zustand';
import { ResearchReport, Status } from '@/types/research';

interface ResearchStore {
  reports: ResearchReport[];
  currentReport: ResearchReport | null;
  setReports: (reports: ResearchReport[]) => void;
  setCurrentReport: (report: ResearchReport | null) => void;
  updateReportStatus: (id: string, status: Partial<ResearchReport>) => void;
}

export const useResearchStore = create<ResearchStore>((set: any) => ({
  reports: [],
  currentReport: null,
  setReports: (reports: ResearchReport[]) => set({ reports }),
  setCurrentReport: (report: ResearchReport | null) => set({ currentReport: report }),
  updateReportStatus: (id: string, updates: Partial<ResearchReport>) => set((state: ResearchStore) => ({
    reports: state.reports.map((r: ResearchReport) => (r.id === id ? { ...r, ...updates } : r)),
    currentReport: state.currentReport?.id === id ? { ...state.currentReport, ...updates } : state.currentReport,
  })),
}));
