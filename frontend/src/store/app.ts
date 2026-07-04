import { create } from 'zustand';

type Jurisdiction = 'US' | 'India' | 'EU';

interface AppStore {
  jurisdiction: Jurisdiction;
  setJurisdiction: (j: Jurisdiction) => void;
}

export const useAppStore = create<AppStore>((set: any) => ({
  jurisdiction: 'US',
  setJurisdiction: (jurisdiction: Jurisdiction) => set({ jurisdiction }),
}));
