import type { WebSocketConnection } from '~/services/websockets.client/WebSocketConnection';
import type { RawWebSocketMessage, SubscriptionHandler } from '~/services/websockets.client/types';

export class SubscriptionManager {
  private subscriptions = new Map<number, Set<SubscriptionHandler<RawWebSocketMessage>>>();
  private removeListener: (() => void) | null = null;

  constructor(private connection: WebSocketConnection) {
    this.removeListener = this.connection.onMessage((msg) => {
      if (typeof msg.templateId === 'number') {
        const handlers = this.subscriptions.get(msg.templateId);
        if (handlers) {
          for (const handler of handlers) {
            try {
              handler(msg);
            } catch (err) {
              console.error(
                `Subscription handler for templateId ${msg.templateId} threw error:`,
                err
              );
            }
          }
        }
      }
    });
  }

  public subscribe<T extends RawWebSocketMessage>(
    templateIds: number | number[],
    handler: SubscriptionHandler<T>
  ): () => void {
    const ids = Array.isArray(templateIds) ? templateIds : [templateIds];

    for (const id of ids) {
      if (!this.subscriptions.has(id)) {
        this.subscriptions.set(id, new Set());
      }

      this.subscriptions.get(id)?.add(handler as SubscriptionHandler<RawWebSocketMessage>);
    }

    return () => {
      for (const id of ids) {
        const set = this.subscriptions.get(id);
        if (set) {
          set.delete(handler as SubscriptionHandler<RawWebSocketMessage>);
          if (set.size === 0) {
            this.subscriptions.delete(id);
          }
        }
      }
    };
  }

  public unsubscribeAll(templateId: number): void {
    this.subscriptions.delete(templateId);
  }

  public clear(): void {
    this.subscriptions.clear();
  }

  public destroy(): void {
    if (this.removeListener) {
      this.removeListener();
      this.removeListener = null;
    }
    this.clear();
  }
}
