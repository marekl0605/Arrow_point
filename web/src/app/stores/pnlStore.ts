import { create } from 'zustand';

export type Position = {
  quantity: number;
  averagePrice: number;
};

interface PnLStore {
  currentPosition: Position;
  openPnL: string;
  actions: {
    setCurrentPosition: (currentPosition: Position) => void;
    setOpenPnL: (openPnL: string) => void;
    resetPnL: () => void;
  };
}

const DEFAULT_POSITION: Position = {
  quantity: 0,
  averagePrice: 0,
} as const;

const DEFAULT_OPEN_PNL = '0.00';

export const usePnLStore = create<PnLStore>((set) => ({
  currentPosition: DEFAULT_POSITION,
  openPnL: DEFAULT_OPEN_PNL,
  actions: {
    setCurrentPosition: (currentPosition) => set({ currentPosition: currentPosition }),
    setOpenPnL: (openPnL: string) => set({ openPnL: openPnL }),
    resetPnL: () => set({ currentPosition: DEFAULT_POSITION, openPnL: DEFAULT_OPEN_PNL }),
  },
}));

export const useCurrentPosition = () => usePnLStore((state) => state.currentPosition);

export const useOpenPnL = () => usePnLStore((state) => state.openPnL);

export const usePnLActions = () => usePnLStore((state) => state.actions);
