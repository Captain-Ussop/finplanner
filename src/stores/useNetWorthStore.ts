import { create } from 'zustand';
import { Asset, Liability } from '@/types';

interface NetWorthState {
  assets: Asset[];
  liabilities: Liability[];
  isLoading: boolean;
  setAssets: (assets: Asset[]) => void;
  setLiabilities: (liabilities: Liability[]) => void;
  setLoading: (isLoading: boolean) => void;
  getNetWorth: () => number;
  getTotalAssets: () => number;
  getTotalLiabilities: () => number;
}

export const useNetWorthStore = create<NetWorthState>((set, get) => ({
  assets: [],
  liabilities: [],
  isLoading: true,
  setAssets: (assets) => set({ assets }),
  setLiabilities: (liabilities) => set({ liabilities }),
  setLoading: (isLoading) => set({ isLoading }),
  getTotalAssets: () => {
    return get().assets.reduce((sum, a) => sum + a.currentValue, 0);
  },
  getTotalLiabilities: () => {
    return get().liabilities.reduce((sum, l) => sum + l.totalAmount, 0);
  },
  getNetWorth: () => {
    return get().getTotalAssets() - get().getTotalLiabilities();
  },
}));
