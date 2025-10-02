import { WebSocketServiceBase } from '~/services/websockets.client/WebSocketServiceBase';

class HistoryService extends WebSocketServiceBase {
  constructor() {
    super(import.meta.env.VITE_WS_HISTORY_URL);
  }
}

export const HistoryServiceInstance = new HistoryService();
