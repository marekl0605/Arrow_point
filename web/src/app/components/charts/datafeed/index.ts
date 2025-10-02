import type {
  Bar,
  HistoryCallback,
  LibrarySymbolInfo,
  OnReadyCallback,
  PeriodParams,
  ResolveCallback,
  DatafeedErrorCallback as ResolveErrorCallback,
  DatafeedErrorCallback,
  ResolutionString,
  SymbolResolveExtension,
  SubscribeBarsCallback,
} from 'charting_library';
import { CONFIGURATION_DATA } from '~/components/charts/datafeed/config';
import {
  fetchSymbolInfoFromMockAPI,
  fetchHistoricalBarsFromMockAPI,
  searchSymbols,
} from '~/components/charts/datafeed/api';
import { subscribeBars, unsubscribeBars } from '~/components/charts/datafeed/websocket';
import { getErrorMessage } from '~/utils/error';

// Use it to keep a record of the most recent bar on the chart (critical for tick resolutions)
const lastBarsCache = new Map<string, Bar>();

/**
 * Datafeed implementation for the TradingView charting library.
 *
 *
 * The `setTimeout` function is used in `onReady`, `resolveSymbol`, and `getBars` to defer callbacks
 * (e.g., `onReadyCallback`, `onSymbolResolvedCallback`, `onHistoryCallback`) to the next event loop tick.
 * This ensures asynchronous execution as expected by the TradingView charting library, preventing
 * potential race conditions or blocking during chart initialization and data loading. The delay is
 * omitted (defaults to 0ms) to minimize latency while maintaining compatibility with TradingView's
 * async callback pattern, as even mock API responses should mimic real-world asynchronous behavior.
 */
const Datafeed = {
  /**
   * Initializes the datafeed configuration.
   * @param callback - Callback to provide configuration data.
   */
  onReady: (callback: OnReadyCallback): void => {
    console.log('onReady: Method call');
    setTimeout(() => callback(CONFIGURATION_DATA));
  },

  /**
   * Resolves symbol information for a given symbol name.
   * @param symbolName - The name of the symbol to resolve.
   * @param onSymbolResolvedCallback - Callback to invoke with resolved symbol info.
   * @param onResolveErrorCallback - Callback to invoke on error.
   * @param extension - Optional extension object
   */

  resolveSymbol: async (
    symbolName: string,
    onSymbolResolvedCallback: ResolveCallback,
    onResolveErrorCallback: ResolveErrorCallback,
    _extension?: SymbolResolveExtension
  ): Promise<void> => {
    console.log('resolveSymbol: Method call for', symbolName);

    try {
      const symbolInfo = await fetchSymbolInfoFromMockAPI(symbolName);
      console.log('resolveSymbol: Symbol resolved', symbolInfo);
      console.log('resolveSymbol: supported_resolutions', symbolInfo.supported_resolutions);
      setTimeout(() => onSymbolResolvedCallback(symbolInfo));
    } catch (error: unknown) {
      const errorMessage = getErrorMessage(error);
      console.error('resolveSymbol: Error Resolving symbol', errorMessage);
      setTimeout(() => onResolveErrorCallback(errorMessage || 'Unknown symbol'));
    }
  },

  /**
   * Fetches historical bars for a symbol.
   * @param symbolInfo - Symbol information.
   * @param resolution - Time resolution.
   * @param periodParams - Period parameters (from, to, countBack).
   * @param onHistoryCallback - Callback to invoke with historical bars.
   * @param onErrorCallback - Callback to invoke on error.
   */
  getBars: async (
    symbolInfo: LibrarySymbolInfo,
    resolution: ResolutionString,
    periodParams: PeriodParams,
    onHistoryCallback: HistoryCallback,
    onErrorCallback: DatafeedErrorCallback
  ): Promise<void> => {
    try {
      if (!symbolInfo) {
        console.error('getBars: Symbol info is undefined');
        const errorMessage = 'Symbol info is required';
        setTimeout(() => onErrorCallback(errorMessage));
        return;
      }

      console.log(
        'getBars: Method call for',
        symbolInfo.ticker || symbolInfo.name || 'unknown',
        resolution,
        periodParams
      );

      const bars = await fetchHistoricalBarsFromMockAPI(symbolInfo, resolution, periodParams);
      console.log('getBars: Bars fetched', bars.length);

      // Save the last bar for tick resolution real-time updates (critical for tick resolutions)
      if (bars.length > 0 && periodParams.firstDataRequest) {
        const symbolKey = symbolInfo.ticker || symbolInfo.name;
        lastBarsCache.set(symbolKey, {
          ...bars[bars.length - 1],
        });
        console.log('getBars: Cached last bar for tick resolution', {
          symbolKey,
          lastBar: bars[bars.length - 1],
        });
      }

      if (bars.length > 0) {
        console.log(`getBars: Passing ${bars.length} bars to onHistoryCallback`);
        setTimeout(() => onHistoryCallback(bars, { noData: false }));
      } else {
        console.log('getBars: No data, passing noData: true');
        setTimeout(() => onHistoryCallback([], { noData: true }));
      }
    } catch (error: unknown) {
      const errorMessage = getErrorMessage(error);
      console.error('getBars: Unexpected Error', errorMessage);
      setTimeout(() => onErrorCallback(errorMessage));
    }
  },

  searchSymbols,
  subscribeBars: (
    symbolInfo: LibrarySymbolInfo,
    resolution: ResolutionString,
    onRealtimeCallback: SubscribeBarsCallback,
    subscriberUID: string,
    onResetCacheNeededCallback: () => void
  ): void => {
    console.log('[subscribeBars]: Method call with subscriberUID:', subscriberUID);
    const symbolKey = symbolInfo.ticker || symbolInfo.name;
    const lastBar = lastBarsCache.get(symbolKey);
    console.log('[subscribeBars]: Last bar from cache:', lastBar);

    subscribeBars(
      symbolInfo,
      resolution,
      onRealtimeCallback,
      subscriberUID,
      onResetCacheNeededCallback,
      lastBar
    );
  },

  unsubscribeBars: (subscriberUID: string): void => {
    console.log('[unsubscribeBars]: Method call with subscriberUID:', subscriberUID);
    unsubscribeBars(subscriberUID);
  },
};

export default Datafeed;
