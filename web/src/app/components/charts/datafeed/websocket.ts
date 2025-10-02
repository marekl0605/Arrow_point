import type {
  Bar,
  LibrarySymbolInfo,
  ResolutionString,
  SubscribeBarsCallback,
} from 'charting_library';
import type { Subscription } from '~/components/charts/datafeed/types';
import { SUPPORTED_RESOLUTIONS, API_ENDPOINTS } from '~/components/charts/datafeed/config';

const activeSubscriptions: Map<string, Subscription> = new Map();
const MOCK_WEBSOCKET_URL = API_ENDPOINTS.WEBSOCKET;
interface ProcessTickForSubscriptionParams {
  tickData: {
    symbol: string;
    price?: number;
    volume?: number;
    time: number;
    type: string;
    bid?: number;
    ask?: number;
    bar?: {
      time: number;
      open: number;
      high: number;
      low: number;
      close: number;
      volume: number;
    };
  };
  sub: Subscription;
}

// Process both tick and bar data from WebSocket
const processTickForSubscription = ({
  tickData,
  sub,
}: ProcessTickForSubscriptionParams): Bar | null => {
  // Handle bar messages (e.g., "10T_BAR", "1_BAR", "tick_BAR")
  if (tickData.type.endsWith('_BAR') && tickData.bar) {
    const bar: Bar = {
      time: Math.floor(tickData.bar.time),
      open: tickData.bar.open,
      high: tickData.bar.high,
      low: tickData.bar.low,
      close: tickData.bar.close,
      volume: tickData.bar.volume,
    };

    return bar;
  }

  // Handle individual tick messages for tick resolutions
  if (tickData.type === 'tick' && tickData.price !== undefined && tickData.volume !== undefined) {
    const { time, price, volume } = tickData;
    const lastBar = sub.lastBar;

    if (!lastBar) {
      // No previous bar, create new one from tick
      const tickBar: Bar = {
        time: Math.floor(time),
        open: price,
        high: price,
        low: price,
        close: price,
        volume,
      };
      return tickBar;
    }

    // Update the existing bar with the new tick data
    // This follows the TradingView tutorial pattern for real-time tick updates
    const updatedBar: Bar = {
      ...lastBar,
      high: Math.max(lastBar.high, price),
      low: Math.min(lastBar.low, price),
      close: price,
      volume: (lastBar.volume || 0) + volume, // Accumulate volume
    };

    console.log('[processTickForSubscription]: Updated bar with tick price', price);
    return updatedBar;
  }

  console.warn('processTickForSubscription: Unknown message type or missing data', tickData);
  return null;
};

export const subscribeBars = (
  symbolInfo: LibrarySymbolInfo,
  resolution: ResolutionString,
  onRealtimeCallback: SubscribeBarsCallback,
  subscriberUID: string,
  _onResetCacheNeededCallback: () => void,
  lastBar?: Bar | null
): void => {
  console.log(
    `subscribeBars: UID: ${subscriberUID}, Symbol: ${symbolInfo.ticker}, Resolution: ${resolution}`
  );
  // Don't map resolutions anymore - pass them through as-is to support tick resolutions
  if (!SUPPORTED_RESOLUTIONS.includes(resolution)) {
    console.error('subscribeBars: Unsupported resolution', {
      resolution,
      supported: SUPPORTED_RESOLUTIONS,
    });
    return;
  }
  if (activeSubscriptions.has(subscriberUID)) {
    console.log('subscribeBars: Already subscribed with this UID');
    return;
  }

  const ws = new WebSocket(MOCK_WEBSOCKET_URL);
  console.log('subscribeBars: Using lastBar:', lastBar);

  const subscription: Subscription = {
    uid: subscriberUID,
    symbolInfo,
    resolution,
    lastBar: lastBar || null,
    handler: onRealtimeCallback,
    websocket: ws,
    listener: (event: MessageEvent) => {
      try {
        const tickData = JSON.parse(event.data as string);
        if (tickData.symbol !== symbolInfo.ticker) {
          return;
        }

        const barToPush = processTickForSubscription({ tickData: tickData, sub: subscription });
        if (barToPush) {
          // Update the lastBar in subscription for future tick processing
          subscription.lastBar = barToPush;
          onRealtimeCallback(barToPush);
        }
      } catch (e) {
        console.error('subscribeBars: Error processing WebSocket message:', e);
      }
    },
  };

  ws.onopen = () => {
    console.log(`subscribeBars: WebSocket opened for ${subscriberUID}`);
    ws.send(
      JSON.stringify({
        action: 'SUBSCRIBE',
        symbol: symbolInfo.ticker,
        resolution: resolution,
      })
    );
  };

  ws.onmessage = subscription.listener;

  ws.onerror = (error) => {
    console.error(`subscribeBars: WebSocket error for ${subscriberUID}:`, error);
  };

  ws.onclose = () => {
    console.log(`subscribeBars: WebSocket closed for ${subscriberUID}`);
    activeSubscriptions.delete(subscriberUID);
  };

  activeSubscriptions.set(subscriberUID, subscription);
};

export const unsubscribeBars = (subscriberUID: string): void => {
  console.log(`unsubscribeBars: UID: ${subscriberUID}`);
  const subscription = activeSubscriptions.get(subscriberUID);
  if (subscription) {
    if (subscription.websocket) {
      subscription.websocket.send(
        JSON.stringify({ action: 'UNSUBSCRIBE', symbol: subscription.symbolInfo.ticker })
      );
      subscription.websocket.onmessage = null;
      subscription.websocket.close();
    }
    activeSubscriptions.delete(subscriberUID);
  }
};
