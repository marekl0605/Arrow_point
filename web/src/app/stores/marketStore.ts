import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { useShallow } from 'zustand/react/shallow';
import { useThrottledValue } from '~/hooks/useThrottledValue';
import { useUserPreferences } from '~/routes/resources+/user-preferences';
import { countDecimals } from '~/utils/utils';

const MAX_TRADES = 200;

export type Trade = {
  id: string;
  price: number;
  size: number;
  side: 'BUY' | 'SELL';
  time: number; // nanoseconds
};

interface MarketData {
  orderBook: { bids: Record<number, number>; asks: Record<number, number> };
  trades: Trade[];
  priceLevels: number[];
  lastTrade: Omit<Trade, 'id' | 'time'> | null;
  tickSize: number;
  maxBidSize: number;
  maxAskSize: number;
}

const initialData: MarketData = {
  orderBook: { bids: {}, asks: {} },
  trades: [],
  priceLevels: [],
  lastTrade: null,
  tickSize: 0.01,
  maxBidSize: 0,
  maxAskSize: 0,
};

const formatPrice = (price: number, tickSize: number): number => {
  return Number(price.toFixed(countDecimals(tickSize || 0.01)));
};

const generatePriceLevelsPure = (price: number, tickSize: number, total = 1000): number[] => {
  const half = Math.floor(total / 2);
  return Array.from({ length: total }, (_, i) => price + (i - half) * tickSize).reverse();
};

const calculateMaxSize = (levels: Record<number, number>): number => {
  const values = Object.values(levels);
  return values.length > 0 ? Math.max(...values) : 0;
};

interface MarketActions {
  setTickSize: (tickSize: number) => void;
  addTrade: (trade: Trade) => void;
  setLastTrade: (lastTrade: Omit<Trade, 'id' | 'time'>) => void;
  resetMarket: () => void;
  setOrderBook: (orderBook: {
    bids?: Record<number, number>;
    asks?: Record<number, number>;
  }) => void;
  updateOrderBook: (update: {
    bidPrice?: number;
    bidSize?: number;
    askPrice?: number;
    askSize?: number;
  }) => void;
}

interface MarketStore extends MarketData {
  actions: MarketActions;
}

export const useMarketStore = create<MarketStore>()(
  immer((set, get) => ({
    ...initialData,

    actions: {
      setTickSize: (tickSize) => set({ tickSize }),

      addTrade: (trade) =>
        set((state) => {
          if (state.trades.some((t) => t.id === trade.id)) {
            return;
          }

          state.trades.unshift(trade);
          if (state.trades.length > MAX_TRADES) {
            state.trades.length = MAX_TRADES;
          }

          const formattedPrice = formatPrice(trade.price, state.tickSize);
          const lastTrade = { side: trade.side, price: formattedPrice, size: trade.size };
          state.lastTrade = lastTrade;

          if (state.priceLevels.length === 0) {
            state.priceLevels = generatePriceLevelsPure(lastTrade.price, state.tickSize);
          }
        }),

      setLastTrade: (rawLastTrade) =>
        set((state) => {
          const formattedPrice = formatPrice(rawLastTrade.price, state.tickSize);
          const lastTrade = { ...rawLastTrade, price: formattedPrice };
          state.lastTrade = lastTrade;

          if (state.priceLevels.length === 0) {
            state.priceLevels = generatePriceLevelsPure(lastTrade.price, state.tickSize);
          }
        }),

      resetMarket: () => {
        const { tickSize } = get();
        set({ ...initialData, tickSize });
      },

      setOrderBook: ({ bids, asks }) =>
        set((state) => {
          if (bids) {
            state.orderBook.bids = bids;
          }
          if (asks) {
            state.orderBook.asks = asks;
          }

          state.maxBidSize = calculateMaxSize(state.orderBook.bids);
          state.maxAskSize = calculateMaxSize(state.orderBook.asks);
        }),

      updateOrderBook: ({ bidPrice, bidSize, askPrice, askSize }) =>
        set((state) => {
          let recalculated = false;

          const updateSide = (
            price: number | undefined,
            size: number | undefined,
            sideMap: Record<number, number>
          ): boolean => {
            if (price === undefined || size === undefined) {
              return false;
            }

            if (size > 0) {
              sideMap[price] = size;
            } else {
              delete sideMap[price];
            }
            return true;
          };

          if (updateSide(bidPrice, bidSize, state.orderBook.bids)) {
            recalculated = true;
          }

          if (updateSide(askPrice, askSize, state.orderBook.asks)) {
            recalculated = true;
          }

          if (recalculated) {
            state.maxBidSize = calculateMaxSize(state.orderBook.bids);
            state.maxAskSize = calculateMaxSize(state.orderBook.asks);
          }
        }),
    },
  }))
);

export const useOrderBook = () => useMarketStore(useShallow((s) => s.orderBook));
export const useTrades = () => useMarketStore(useShallow((s) => s.trades));
export const usePriceLevels = () => useMarketStore(useShallow((s) => s.priceLevels));
export const useLastTrade = () => useMarketStore((s) => s.lastTrade);
export const useTickSize = () => useMarketStore((s) => s.tickSize);
export const useMaxBidSize = () => useMarketStore((s) => s.maxBidSize);
export const useMaxAskSize = () => useMarketStore((s) => s.maxAskSize);

export const useThrottledTrades = (maxFps = 60) => {
  const trades = useMarketStore((state) => state.trades);
  return useThrottledValue(trades, maxFps);
};
export const useThrottledLastPrice = (maxFps = 60) => {
  const lastPrice = useMarketStore((state) => state.lastTrade?.price || 0);
  return useThrottledValue(lastPrice, maxFps);
};
export const useThrottledLastTradeByPrice = (price: number, maxFps = 60) => {
  const lastTrade = useMarketStore((state) =>
    state.lastTrade?.price === price ? state.lastTrade : null
  );
  return useThrottledValue(lastTrade, maxFps);
};

const sizeInRange = (
  price: number,
  enabled: boolean,
  lastPrice: number | undefined,
  tickSize: number
): number => {
  if (!enabled || lastPrice === undefined || tickSize === 0) {
    return 0;
  }

  const minPrice = lastPrice - 20 * tickSize;
  const maxPrice = lastPrice + 20 * tickSize;

  return price >= minPrice && price <= maxPrice ? 1 : 0;
};

const useRawBidSizeInRange = (price: number) => {
  const { userPrefs } = useUserPreferences();
  const limitQuotes = userPrefs?.domLimitQuotes === true;

  return useMarketStore((state) => {
    const size = state.orderBook.bids[price] || 0;
    if (!limitQuotes) {
      return size;
    }

    const inRange = sizeInRange(price, limitQuotes, state.lastTrade?.price, state.tickSize);
    return inRange ? size : 0;
  });
};

const useRawAskSizeInRange = (price: number) => {
  const { userPrefs } = useUserPreferences();
  const limitQuotes = userPrefs?.domLimitQuotes === true;

  return useMarketStore((state) => {
    const size = state.orderBook.asks[price] || 0;
    if (!limitQuotes) {
      return size;
    }

    const inRange = sizeInRange(price, limitQuotes, state.lastTrade?.price, state.tickSize);
    return inRange ? size : 0;
  });
};

export const useBidSizeInRange = (price: number) => {
  const rawValue = useRawBidSizeInRange(price);
  return useThrottledValue(rawValue);
};

export const useAskSizeInRange = (price: number) => {
  const rawValue = useRawAskSizeInRange(price);
  return useThrottledValue(rawValue);
};
