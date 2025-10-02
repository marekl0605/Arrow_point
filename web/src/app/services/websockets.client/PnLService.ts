import { WebSocketServiceBase } from '~/services/websockets.client/WebSocketServiceBase';
import type {
  InstrumentPnLPositionUpdatesResponse,
  WebSocketMessage,
} from '~/services/websockets.client/types';

class PnLService extends WebSocketServiceBase {
  constructor() {
    super(import.meta.env.VITE_WS_PNL_URL);
  }

  public requestPnLPositionSnapshot(requestData: {
    fcmId: string;
    ibId: string;
    accountId: string;
  }): Promise<InstrumentPnLPositionUpdatesResponse[]> {
    return this.requests.requestMultiple<InstrumentPnLPositionUpdatesResponse>(
      {
        templateId: 402,
        fcmId: requestData.fcmId,
        ibId: requestData.ibId,
        accountId: requestData.accountId,
      },
      450,
      403
    );
  }

  public subscribeToPnLPositionUpdates(
    requestData: {
      fcmId: string;
      ibId: string;
      accountId: string;
    },
    handler: (update: InstrumentPnLPositionUpdatesResponse) => void
  ): () => void {
    const subscribeMessage = {
      templateId: 400,
      fcmId: requestData.fcmId,
      ibId: requestData.ibId,
      accountId: requestData.accountId,
      request: 1,
    };

    this.connection.send(subscribeMessage);

    const unsubscribe = this.subscriptions.subscribe<InstrumentPnLPositionUpdatesResponse>(
      450,
      (msg) => handler(msg)
    );

    return () => {
      this.connection.send({ ...subscribeMessage, request: 2 });
      unsubscribe();
    };
  }
}

export const PnLServiceInstance = new PnLService();
