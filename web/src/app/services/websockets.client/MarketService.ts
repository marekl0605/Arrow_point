import { WebSocketServiceBase } from '~/services/websockets.client/WebSocketServiceBase';
import type {
  MarketUpdateHandlers,
  ReferenceDataResponse,
  WebSocketMessage,
} from '~/services/websockets.client/types';

class MarketService extends WebSocketServiceBase {
  constructor() {
    super(import.meta.env.VITE_WS_TICKER_URL);
  }

  public requestReferenceData(exchange: string, symbol: string): Promise<ReferenceDataResponse> {
    return this.requests.request<ReferenceDataResponse>({ templateId: 14, exchange, symbol }, 15);
  }

  public subscribeToMarketUpdates(
    exchange: string,
    symbol: string,
    handlers: Required<MarketUpdateHandlers>
  ): () => void {
    const subscribeMessage = {
      templateId: 100,
      updateBits: 131071,
      exchange,
      symbol,
      request: 1,
    };

    this.connection.send(subscribeMessage);

    const unsubscribeFunctions: (() => void)[] = [];

    for (const templateId of Object.keys(handlers).map(Number)) {
      const handler = handlers[templateId as keyof MarketUpdateHandlers];

      if (!handler) {
        continue;
      }

      const unsubscribe = this.subscriptions.subscribe(templateId, (msg: WebSocketMessage) => {
        (handler as (msg: WebSocketMessage) => void)(msg);
      });

      unsubscribeFunctions.push(unsubscribe);
    }

    return () => {
      this.connection.send({ ...subscribeMessage, request: 2 });
      for (const unsubscribe of unsubscribeFunctions) {
        unsubscribe();
      }
    };
  }
}

export const MarketServiceInstance = new MarketService();
