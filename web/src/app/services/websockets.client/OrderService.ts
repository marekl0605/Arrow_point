import { WebSocketServiceBase } from '~/services/websockets.client/WebSocketServiceBase';
import type { AccountListResponse, LoginInfoResponse } from '~/services/websockets.client/types';

class OrderService extends WebSocketServiceBase {
  constructor() {
    super(import.meta.env.VITE_WS_ORDER_URL);
  }

  public requestLoginInfo(): Promise<LoginInfoResponse> {
    return this.requests.request<LoginInfoResponse>({ templateId: 300 }, 301);
  }

  public requestAccountList(requestData: {
    fcmId: string;
    ibId: string;
    userType: string;
  }): Promise<AccountListResponse[]> {
    return this.requests.requestMultiple<AccountListResponse>(
      {
        templateId: 302,
        fcmId: requestData.fcmId,
        ibId: requestData.ibId,
        userType: requestData.userType,
      },
      303
    );
  }
}

export const OrderServiceInstance = new OrderService();
