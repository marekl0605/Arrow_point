import { WebSocketServiceBase } from '~/services/websockets.client/WebSocketServiceBase';

class RepoService extends WebSocketServiceBase {
  constructor() {
    super(import.meta.env.VITE_WS_REPO_URL);
  }
}

export const RepoServiceInstance = new RepoService();
