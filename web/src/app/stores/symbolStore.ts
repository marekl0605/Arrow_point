import { create } from 'zustand';
import type { ReferenceDataResponse } from '~/services/websockets.client/types';
import type { SupportedSymbol } from '~/types/symbol';

interface SymbolStore {
  symbol: SupportedSymbol | undefined;
  referenceData: ReferenceDataResponse | undefined;
  isMicroTrade: boolean;
  actions: {
    setSymbol: (symbol: SupportedSymbol) => void;
    setReferenceData: (data: ReferenceDataResponse) => void;
    setIsMicroTrade: (isMicroTrade: boolean) => void;
  };
}

export const useSymbolStore = create<SymbolStore>((set) => ({
  symbol: undefined,
  referenceData: undefined,
  isMicroTrade: false,
  actions: {
    setSymbol: (symbol) => set({ symbol: symbol }),
    setReferenceData: (data) => set({ referenceData: data }),
    setIsMicroTrade: (value: boolean) => set({ isMicroTrade: value }),
  },
}));

export const useSymbol = () => useSymbolStore((state) => state.symbol);

export const useSymbolReferenceData = () => useSymbolStore((state) => state.referenceData);

export const usePriceDecimalPrecision = () =>
  useSymbolStore((state) => state.referenceData?.ftoqPrice);

export const useTickSize = () => useSymbolStore((state) => state.referenceData?.minQpriceChange);

export const useIsMicroTrade = () => useSymbolStore((state) => state.isMicroTrade);

export const useSymbolActions = () => useSymbolStore((state) => state.actions);
