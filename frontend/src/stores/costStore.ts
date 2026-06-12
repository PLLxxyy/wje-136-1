import { create } from 'zustand';
import { AppError, CostEntry } from '../types';

interface CostState {
  costs: CostEntry[];
  error?: AppError;
  setCosts: (costs: CostEntry[]) => void;
  setCostError: (error?: AppError) => void;
  addCostEntry: (entry: CostEntry) => void;
}

export const useCostStore = create<CostState>((set) => ({
  costs: [],
  setCosts: (costs) => set({ costs }),
  setCostError: (error) => set({ error }),
  addCostEntry: (entry) => set((state) => ({ costs: [...state.costs, entry] })),
}));
