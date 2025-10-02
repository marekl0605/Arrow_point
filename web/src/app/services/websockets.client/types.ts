export interface ILogger {
  log(message: string, ...args: unknown[]): void;
  warn(message: string, ...args: unknown[]): void;
  error(message: string, ...args: unknown[]): void;
}

export type WebSocketClientState = 'CONNECTING' | 'OPEN' | 'CLOSING' | 'CLOSED' | 'ERROR';

export interface ReconnectionPolicy {
  maxRetries: number;
  initialDelay: number;
  maxDelay: number;
  shouldReconnect: () => boolean;
}

export interface WebSocketConnectionOptions {
  url: string;
  logger?: ILogger;
  heartbeatInterval?: number;
  reconnectionPolicy?: Partial<ReconnectionPolicy>;
}

export interface RawWebSocketMessage {
  [key: string]: unknown;
}

export type WebSocketMessage<
  TTemplateId extends number = number,
  TExtraProps extends Record<string, unknown> = Record<string, unknown>,
> = {
  templateId: TTemplateId;
} & TExtraProps;

export type SubscriptionHandler<T> = (message: T) => void;

export type MarketUpdateMessage = MarketUpdateResponse | BestBidOfferResponse | OrderBookResponse;

export type MarketUpdateHandlers = {
  [K in MarketUpdateMessage['templateId']]?: (
    update: Extract<MarketUpdateMessage, { templateId: K }>
  ) => void;
};

export type LoginResponse = WebSocketMessage<
  11,
  {
    user: string;
    password: string;
  }
>;

export type ReferenceDataResponse = WebSocketMessage<
  15,
  {
    symbolName: string;
    expirationDate: string;
    productCode: string;
    symbol: string;
    exchange: string;
    exchangeSymbol: string;
    instrumentType: string;
    userMsg: string[];
    rpCode: string[];
    presenceBits: number;
    currency: string;
    ftoqPrice: number;
    qtofPrice: number;
    minQpriceChange: number;
    minFpriceChange: number;
    singlePointValue: number;
    clearBits: number;
    tradingSymbol: string;
    tradingExchange: string;
  }
>;

export type MarketUpdateResponse = WebSocketMessage<
  150,
  {
    tradePrice: number;
    netChange: number;
    percentChange: number;
    tradeSize: number;
    vwap: number;
    symbol: string;
    exchange: string;
    aggressor: 'SELL' | 'BUY';
    presenceBits: number;
    exchangeOrderId: string;
    ssboe: number;
    usecs: number;
    sourceSsboe: number;
    sourceUsecs: number;
    sourceNsecs?: number;
    jopSsboe: number;
    jopNsecs: number;
    aggressorExchangeOrderId: string;
    isSnapshot?: boolean;
  }
>;

export type BestBidOfferResponse = WebSocketMessage<
  151,
  {
    bidPrice?: number;
    askPrice?: number;
    bidSize: number;
    askSize: number;
    symbol: string;
    exchange: string;
    presenceBits: number;
    ssboe: number;
    usecs: number;
    bidOrders: number;
    askOrders: number;
    bidImplicitSize: number;
    askImplicitSize: number;
    leanPrice: number;
  }
>;

export type OrderBookResponse = WebSocketMessage<
  156,
  {
    symbol: string;
    exchange: string;
    presenceBits: number;
    bidPrice: number[];
    bidSize: number[];
    askPrice: number[];
    askSize: number[];
    bidOrders: number[];
    askOrders: number[];
    implBidSize: number[];
    implAskSize: number[];
    updateType: string;
  }
>;

export type InstrumentPnLPositionUpdatesResponse = WebSocketMessage<
  450,
  {
    isSnapshot?: boolean;
    productCode: string;
    symbol: string;
    exchange: string;
    instrumentType: string;
    ssboe: number;
    usecs: number;
    accountId: string;
    fcmId: string;
    ibId: string;
    orderBuyQty: number;
    orderSellQty: number;
    fillBuyQty: number;
    fillSellQty: number;
    buyQty: number;
    sellQty: number;
    mtmSecurity: string;
    avgOpenFillPrice?: number;
    templateId: 450;
    openPositionPnl: string;
    openPositionQuantity: number;
    closedPositionPnl: string;
    closedPositionQuantity: number;
    netQuantity: number;
    openLongOptionsValue: string;
    openShortOptionsValue: string;
    closedOptionsValue: string;
    optionCashReserved: string;
    dayOpenPnl: number;
    dayClosedPnl: number;
    dayPnl: number;
    dayOpenPnlOffset: number;
    dayClosedPnlOffset: number;
    rpCode?: string[];
  }
>;

export type LoginInfoResponse = WebSocketMessage<
  301,
  {
    userMsg: string[];
    rpCode: string[];
    fcmId: string;
    ibId: string;
    userType: string;
    firstName: string;
    lastName: string;
  }
>;

export type AccountListResponse = WebSocketMessage<
  303,
  {
    userMsg: string[];
    rqHandlerRpCode: string[];
    accountName: string;
    accountId: string;
    fcmId: string;
    ibId: string;
    accountCurrency: string;
    rpCode?: string[];
  }
>;
