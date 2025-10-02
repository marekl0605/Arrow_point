import { MarketServiceInstance } from '~/services/websockets.client/MarketService';
import { OrderServiceInstance } from '~/services/websockets.client/OrderService';
import { PnLServiceInstance } from '~/services/websockets.client/PnLService';
import { HistoryServiceInstance } from '~/services/websockets.client/HistoryService';
import { RepoServiceInstance } from '~/services/websockets.client/RepoService';

export const Services = {
  market: MarketServiceInstance,
  pnl: PnLServiceInstance,
  history: HistoryServiceInstance,
  repo: RepoServiceInstance,
  order: OrderServiceInstance,
};
