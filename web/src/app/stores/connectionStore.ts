import { create } from 'zustand';
import { Services } from '~/services/websockets.client/Services';
import type { WebSocketClientState } from '~/services/websockets.client/types';

export interface WebSocketServiceStatus {
  state: WebSocketClientState | 'LOGGED';
  error: string | null;
}

export type WebSocketServiceKey = 'market' | 'pnl' | 'order' | 'history' | 'repo';

export type WebSocketServicesStatus = {
  [K in WebSocketServiceKey]: WebSocketServiceStatus;
};

const initialServiceStatus: WebSocketServiceStatus = {
  state: 'CLOSED',
  error: null,
};

const initialStatuses: WebSocketServicesStatus = {
  market: { ...initialServiceStatus },
  pnl: { ...initialServiceStatus },
  order: { ...initialServiceStatus },
  history: { ...initialServiceStatus },
  repo: { ...initialServiceStatus },
};

interface WebSocketStore {
  statuses: WebSocketServicesStatus;
  connectAll: () => Promise<void>;
  disconnectAll: () => void;
  refreshStatus: () => void;
  loginAll: (username: string, password: string) => Promise<void>;
}

export const useWebSocketStore = create<WebSocketStore>()((set, get) => {
  for (const key of Object.keys(Services) as WebSocketServiceKey[]) {
    const service = Services[key];
    const connection = service.connection;

    if (connection) {
      connection.onStateChange((newState) => {
        set((state) => ({
          statuses: {
            ...state.statuses,
            [key]: {
              ...state.statuses[key],
              state: newState,
              error: null,
            },
          },
        }));
      });
    }
  }

  return {
    statuses: { ...initialStatuses },

    connectAll: async () => {
      const promises: Promise<void>[] = [];

      for (const key of Object.keys(Services) as WebSocketServiceKey[]) {
        const service = Services[key];
        if (service && typeof service.connect === 'function') {
          promises.push(
            service.connect().catch((error) => {
              console.error(`Error connecting to ${key} service:`, error);
              set((state) => ({
                statuses: {
                  ...state.statuses,
                  [key]: {
                    ...state.statuses[key],
                    error: error instanceof Error ? error.message : 'Unknown error',
                  },
                },
              }));
            })
          );
        }
      }

      await Promise.all(promises);
      get().refreshStatus();
    },

    disconnectAll: () => {
      for (const key of Object.keys(Services) as WebSocketServiceKey[]) {
        const service = Services[key];
        if (service && typeof service.disconnect === 'function') {
          try {
            service.disconnect();
          } catch (error) {
            console.error(`Error disconnecting from ${key} service:`, error);
          }
        }
      }
      get().refreshStatus();
    },

    refreshStatus: () => {
      set((state) => {
        const newStatuses: WebSocketServicesStatus = { ...state.statuses };
        for (const key of Object.keys(Services) as WebSocketServiceKey[]) {
          const service = Services[key];
          if (service && typeof service.getState === 'function') {
            const currentState = service.getState() as WebSocketClientState;
            newStatuses[key] = {
              state: currentState,
              error: null,
            };
          }
        }
        return { statuses: newStatuses };
      });
    },

    loginAll: async (username, password) => {
      for (const key of Object.keys(Services) as WebSocketServiceKey[]) {
        const service = Services[key];
        try {
          await service.login(username, password);

          set((state) => ({
            statuses: {
              ...state.statuses,
              [key]: {
                ...state.statuses[key],
                state: 'LOGGED',
                error: null,
              },
            },
          }));
        } catch (error) {
          console.error(`Error logging into ${key} service:`, error);
          set((state) => ({
            statuses: {
              ...state.statuses,
              [key]: {
                ...state.statuses[key],
                error: error instanceof Error ? error.message : 'Login failed',
              },
            },
          }));
        }
      }
    },
  };
});

export const useWebSocketServiceStatus = (
  serviceKey: WebSocketServiceKey
): WebSocketServiceStatus => {
  return useWebSocketStore((state) => state.statuses[serviceKey]);
};
