import { RequestResponseManager } from '~/services/websockets.client/RequestResponseManager';
import { SubscriptionManager } from '~/services/websockets.client/SubscriptionManager';
import { WebSocketConnection } from '~/services/websockets.client/WebSocketConnection';
import type { LoginResponse, WebSocketClientState } from '~/services/websockets.client/types';

interface SubscriptionState {
  subscriptions: Map<string, object>;
  isAuthenticated: boolean;
  authCredentials?: { username: string; password: string };
}

export abstract class WebSocketServiceBase {
  protected readonly _connection: WebSocketConnection;
  protected requests: RequestResponseManager;
  protected subscriptions: SubscriptionManager;
  private openPromise: Promise<void> | null = null;
  private openResolve: (() => void) | null = null;
  private subscriptionState: SubscriptionState;
  private isReconnecting = false;

  constructor(url: string) {
    this._connection = new WebSocketConnection({
      url,
      logger: {
        log(message: string) {
          console.log(`[WS][${this.constructor.name}] ${message}`);
        },
        warn(message: string) {
          console.warn(`[WS][${this.constructor.name}] ${message}`);
        },
        error(message: string) {
          console.error(`[WS][${this.constructor.name}] ${message}`);
        },
      },
    });

    this.requests = new RequestResponseManager(this._connection);
    this.subscriptions = new SubscriptionManager(this._connection);

    // Initialize subscription state
    this.subscriptionState = {
      subscriptions: new Map(),
      isAuthenticated: false,
    };

    this.connection.onStateChange((state: WebSocketClientState) => {
      if (state === 'OPEN') {
        if (this.openResolve) {
          this.openResolve();
          this.openResolve = null;
          this.openPromise = null;
        }

        // Handle reconnection
        if (this.isReconnecting) {
          this.handleReconnection();
          this.isReconnecting = false;
        }
      } else if (state === 'CLOSED' || state === 'ERROR') {
        // Mark as reconnecting for next connection
        this.isReconnecting =
          this.subscriptionState.isAuthenticated || this.subscriptionState.subscriptions.size > 0;
      }
    });
  }

  public async connect(): Promise<void> {
    this._connection.connect();
    await this.waitForOpen();
  }

  public async waitForOpen(): Promise<void> {
    if (this.connection.getState() === 'OPEN') {
      return;
    }

    if (!this.openPromise) {
      this.openPromise = new Promise<void>((resolve) => {
        this.openResolve = resolve;
      });
    }

    await this.openPromise;
  }

  public getState(): string {
    return this._connection.getState();
  }

  get connection(): WebSocketConnection {
    return this._connection;
  }

  public async login(username: string, password: string): Promise<LoginResponse> {
    const loginResponse = await this.requests.request<LoginResponse>(
      {
        templateId: 10,
        user: username,
        password: password,
      },
      11
    );

    // Store credentials for reconnection
    this.subscriptionState.isAuthenticated = true;
    this.subscriptionState.authCredentials = { username, password };

    return loginResponse;
  }

  protected persistentSubscribe(key: string, subscriptionData: object): void {
    // Store subscription for reconnection
    this.subscriptionState.subscriptions.set(key, subscriptionData);

    // Delegate to subscription manager
    this.subscriptions.subscribe(key, subscriptionData);
  }

  protected persistentUnsubscribe(key: string): void {
    this.subscriptionState.subscriptions.delete(key);
    this.subscriptions.unsubscribe(key);
  }

  private async handleReconnection(): Promise<void> {
    try {
      // Re-authenticate if was previously authenticated
      if (this.subscriptionState.isAuthenticated && this.subscriptionState.authCredentials) {
        console.log(`[WS][${this.constructor.name}] Re-authenticating after reconnection...`);
        await this.login(
          this.subscriptionState.authCredentials.username,
          this.subscriptionState.authCredentials.password
        );
      }

      // Restore all subscriptions after authentication
      if (this.subscriptionState.subscriptions.size > 0) {
        console.log(
          `[WS][${this.constructor.name}] Restoring ${this.subscriptionState.subscriptions.size} subscriptions...`
        );
        await this.restoreSubscriptions();
      }

      this.onReconnected();
    } catch (error) {
      console.error(
        `[WS][${this.constructor.name}] Failed to restore state after reconnection:`,
        error
      );
    }
  }

  private async restoreSubscriptions(): Promise<void> {
    for (const [key, subscriptionData] of this.subscriptionState.subscriptions) {
      try {
        // Re-send subscription requests
        this.subscriptions.subscribe(key, subscriptionData);

        // Add small delay between subscriptions to avoid overwhelming the server
        await new Promise((resolve) => setTimeout(resolve, 100));
      } catch (error) {
        console.error(
          `[WS][${this.constructor.name}] Failed to restore subscription ${key}:`,
          error
        );
      }
    }
  }

  protected onReconnected(): void {
    console.log(`[WS][${this.constructor.name}] Successfully reconnected and restored state`);
  }

  public getSubscriptionCount(): number {
    return this.subscriptionState.subscriptions.size;
  }

  public isAuthenticated(): boolean {
    return this.subscriptionState.isAuthenticated;
  }

  public disconnect(): void {
    this.subscriptionState.isAuthenticated = false;
    this.subscriptionState.authCredentials = undefined;
    this.subscriptionState.subscriptions.clear();
    this._connection.disconnect();
  }
}
