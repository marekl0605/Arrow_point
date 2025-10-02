import type {
  Bar,
  LibrarySymbolInfo,
  PeriodParams,
  ResolutionString,
  SearchSymbolResultItem,
  SearchSymbolsCallback,
} from 'charting_library';
import { API_ENDPOINTS, SUPPORTED_RESOLUTIONS } from '~/components/charts/datafeed/config';
import { getErrorMessage } from '~/utils/error';

export const fetchSymbolInfoFromMockAPI = async (
  symbolName: string
): Promise<LibrarySymbolInfo> => {
  console.log('fetchSymbolInfoFromMockAPI: Fetching symbol', { symbolName });
  if (!symbolName) {
    console.error('fetchSymbolInfoFromMockAPI: Symbol name is empty');
    throw new Error('Symbol name is required');
  }
  try {
    const response = await fetch(`${API_ENDPOINTS.SYMBOL_INFO}/${encodeURIComponent(symbolName)}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });
    if (!response.ok) {
      const errorText = await response.text().catch(() => 'Unknown error');
      const errorMessage = `Failed to fetch symbol info: ${response.status} - ${errorText}`;
      console.error(errorMessage);
      throw new Error(errorMessage);
    }
    const data = await response.json();
    if (data.error) {
      const errorMessage = `Failed to fetch symbol info: Server error - ${data.error}`;
      console.error(errorMessage);
      throw new Error(data.error);
    }
    console.log('fetchSymbolInfoFromMockAPI: Symbol info received', data);
    const symbolInfo = {
      ...data,
      ticker: data.ticker || symbolName,
      name: data.name || symbolName,
    };
    return symbolInfo;
  } catch (error: unknown) {
    const errorMessage = getErrorMessage(error);
    console.error('fetchSymbolInfoFromMockAPI: Error', errorMessage);
    throw new Error(errorMessage);
  }
};

export const fetchHistoricalBarsFromMockAPI = async (
  symbolInfo: LibrarySymbolInfo,
  resolution: ResolutionString,
  periodParams: PeriodParams
): Promise<Bar[]> => {
  const { from, to, countBack } = periodParams;
  const symbol = symbolInfo.ticker || symbolInfo.name;
  console.log(
    'fetchHistoricalBarsFromMockAPI: Starting with resolution:',
    resolution,
    'type:',
    typeof resolution
  );

  if (!symbol || !resolution || from === undefined || to === undefined) {
    console.error('fetchHistoricalBarsFromMockAPI: Missing required parameters', {
      symbol,
      resolution,
      from,
      to,
      countBack,
    });
    throw new Error('Missing required parameters: symbol, resolution, from, and to are required');
  }
  // Don't map resolutions anymore - pass them through as-is to support tick resolutions
  if (!SUPPORTED_RESOLUTIONS.includes(resolution)) {
    console.error('fetchHistoricalBarsFromMockAPI: Unsupported resolution', {
      resolution,
      supported: SUPPORTED_RESOLUTIONS,
    });
    throw new Error(
      `Unsupported resolution: ${resolution}. Supported: ${SUPPORTED_RESOLUTIONS.join(', ')}`
    );
  }
  const queryParams: Record<string, string> = {
    symbol,
    resolution,
    from: Math.floor(from).toString(),
    to: Math.floor(to).toString(),
  };
  if (countBack !== undefined && countBack > 0) {
    queryParams.countBack = Math.floor(countBack).toString();
  }
  const query = new URLSearchParams(queryParams);
  const url = `${API_ENDPOINTS.HISTORY}?${query}`;
  console.log('fetchHistoricalBarsFromMockAPI: Sending request', {
    url,
    query: query.toString(),
    params: queryParams,
  });
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });
    if (!response.ok) {
      const errorText = await response.text().catch(() => 'Unknown error');
      const errorMessage = `Failed to fetch historical bars: ${response.status} - ${errorText}`;
      console.error(errorMessage);
      throw new Error(errorMessage);
    }
    const data = await response.json();
    if (data.error) {
      const errorMessage = `Failed to fetch historical bars: Server error - ${data.error}`;
      console.error(errorMessage);
      throw new Error(data.error);
    }
    console.log('fetchHistoricalBarsFromMockAPI: Bars received', { count: data.length });
    return data;
  } catch (error: unknown) {
    const errorMessage = getErrorMessage(error);
    console.error('fetchHistoricalBarsFromMockAPI: Error', errorMessage);
    throw new Error(errorMessage);
  }
};

export const searchSymbols = async (
  userInput: string,
  exchange: string,
  symbolType: string,
  onResultReadyCallback: SearchSymbolsCallback
): Promise<void> => {
  try {
    const response = await fetch(API_ENDPOINTS.SYMBOLS, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });
    if (!response.ok) {
      const errorMessage = `Failed to fetch symbols: ${response.statusText}`;
      console.error(errorMessage);
      return;
    }
    const data = await response.json();
    console.log('searchSymbols: Raw API response', data);
    const filtered = data
      .filter(
        (item: SearchSymbolResultItem) =>
          (userInput === '' || item.symbol.toLowerCase().includes(userInput.toLowerCase())) &&
          (exchange === '' || item.exchange === exchange) &&
          (symbolType === '' || symbolType === 'all' || item.type === symbolType)
      )
      .map((item: SearchSymbolResultItem) => ({
        symbol: item.symbol,
        full_name: item.ticker || `${item.exchange}:${item.symbol}`,
        description: item.description || item.symbol,
        exchange: item.exchange,
        type: item.type,
        ticker: item.symbol,
      }));
    console.log('searchSymbols: Symbols filtered', { count: filtered.length });
    setTimeout(() => onResultReadyCallback(filtered));
  } catch (error: unknown) {
    const errorMessage = getErrorMessage(error);
    console.error('searchSymbols: Error fetching symbols', errorMessage);
    setTimeout(() => onResultReadyCallback([]));
  }
};
