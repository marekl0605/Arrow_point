import type {
  Bar,
  LibrarySymbolInfo,
  ResolutionString,
  SubscribeBarsCallback,
} from 'charting_library';

export interface Subscription {
  uid: string;
  symbolInfo: LibrarySymbolInfo;
  resolution: ResolutionString;
  lastBar: Bar | null;
  handler: SubscribeBarsCallback;
  websocket: WebSocket | null;
  listener: (event: MessageEvent) => void;
}

// Placeholder for ApiResponse if needed later
export interface ApiResponse<T> {
  data: T;
  error?: string;
}
