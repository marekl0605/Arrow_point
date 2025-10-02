import type { WebSocketMessage } from '~/services/websockets.client/types';
import type { WebSocketConnection } from './WebSocketConnection';

export class RequestResponseManager {
  private static readonly MAX_PENDING_REQUESTS = 1000;
  private static readonly REQUEST_TIMEOUT = 30000;
  private static readonly CLEANUP_INTERVAL = 60000; // 1 minute

  private pending = new Map<
    number,
    {
      resolve: (value: WebSocketMessage) => void;
      reject: (reason: unknown) => void;
      createdAt: number;
      timeoutId: ReturnType<typeof setTimeout>;
    }
  >();
  private pendingMulti = new Map<
    string,
    {
      dataTemplateId: number;
      endTemplateId: number;
      messages: WebSocketMessage[];
      resolve: (value: WebSocketMessage[]) => void;
      reject: (reason: unknown) => void;
      timeoutId: ReturnType<typeof setTimeout> | null;
    }
  >();

  private removeListenerSingle: (() => void) | null = null;
  private removeListenerMulti: (() => void) | null = null;
  private cleanupTimer: ReturnType<typeof setInterval> | null = null;

  constructor(private connection: WebSocketConnection) {
    this.removeListenerSingle = this.connection.onMessage((msg) => {
      if (typeof msg.templateId === 'number') {
        const pending = this.pending.get(msg.templateId);
        if (pending) {
          this.pending.delete(msg.templateId);
          clearTimeout(pending.timeoutId);
          pending.resolve(msg as WebSocketMessage);
        }
      }
    });

    this.removeListenerMulti = this.connection.onMessage((msg) => {
      if (typeof msg.templateId !== 'number') {
        return;
      }

      for (const [key, pending] of this.pendingMulti.entries()) {
        if (
          msg.templateId === pending.endTemplateId &&
          Array.isArray(msg.rpCode) &&
          (msg.rpCode.includes('no data') || msg.rpCode[0] === '0')
        ) {
          this.pendingMulti.delete(key);
          if (pending.timeoutId) {
            clearTimeout(pending.timeoutId);
          }
          pending.resolve(pending.messages);
          return;
        }

        if (msg.templateId === pending.dataTemplateId) {
          pending.messages.push(msg as WebSocketMessage);
        }
      }
    });

    // Start periodic cleanup for orphaned requests
    this.cleanupTimer = setInterval(() => {
      this.cleanupOrphanedRequests();
    }, RequestResponseManager.CLEANUP_INTERVAL);
  }

  public request<T extends WebSocketMessage>(
    message: WebSocketMessage,
    responseTemplateId: T['templateId']
  ): Promise<T> {
    if (this.connection.getState() !== 'OPEN') {
      return Promise.reject(new Error('Connection not open'));
    }

    // Prevent memory exhaustion
    if (this.pending.size >= RequestResponseManager.MAX_PENDING_REQUESTS) {
      return Promise.reject(new Error('Too many pending requests - request limit exceeded'));
    }

    return new Promise<T>((resolve, reject) => {
      // Add automatic timeout for single requests
      const timeoutId = setTimeout(() => {
        this.pending.delete(responseTemplateId);
        reject(
          new Error(
            `Request timeout for templateId ${responseTemplateId} after ${RequestResponseManager.REQUEST_TIMEOUT}ms`
          )
        );
      }, RequestResponseManager.REQUEST_TIMEOUT);

      this.pending.set(responseTemplateId, {
        resolve: (value: WebSocketMessage) => {
          clearTimeout(timeoutId);
          resolve(value as T);
        },
        reject: (reason: unknown) => {
          clearTimeout(timeoutId);
          reject(reason);
        },
        createdAt: Date.now(),
        timeoutId,
      });

      this.connection.send(message);
    });
  }

  public requestMultiple<T extends WebSocketMessage>(
    message: WebSocketMessage,
    dataTemplateId: number,
    endTemplateId: number = dataTemplateId,
    timeoutMs = 30000
  ): Promise<T[]> {
    if (this.connection.getState() !== 'OPEN') {
      return Promise.reject(new Error('Connection not open'));
    }

    return new Promise<T[]>((resolve, reject) => {
      let timeoutId: ReturnType<typeof setTimeout> | null = null;

      timeoutId = setTimeout(() => {
        this.pendingMulti.delete(`${dataTemplateId}-${endTemplateId}`);
        reject(new Error(`Request timeout: no final message for endTemplateId ${endTemplateId}`));
      }, timeoutMs);

      this.pendingMulti.set(`${dataTemplateId}-${endTemplateId}`, {
        dataTemplateId,
        endTemplateId,
        messages: [],
        resolve: resolve as (value: WebSocketMessage[]) => void,
        reject,
        timeoutId,
      });

      this.connection.send(message);
    });
  }

  public cancel(templateId: number): boolean {
    const pending = this.pending.get(templateId);
    if (pending) {
      clearTimeout(pending.timeoutId);
      this.pending.delete(templateId);
      return true;
    }
    return false;
  }

  public cancelMultiple(dataTemplateId: number, endTemplateId: number = dataTemplateId): boolean {
    const key = `${dataTemplateId}-${endTemplateId}`;
    const pending = this.pendingMulti.get(key);
    if (pending) {
      if (pending.timeoutId) {
        clearTimeout(pending.timeoutId);
      }
      this.pendingMulti.delete(key);
      return true;
    }
    return false;
  }

  public clear(): void {
    // Clear all timeouts before clearing maps
    for (const [, pending] of this.pending.entries()) {
      clearTimeout(pending.timeoutId);
    }

    for (const [, pending] of this.pendingMulti.entries()) {
      if (pending.timeoutId) {
        clearTimeout(pending.timeoutId);
      }
    }

    this.pending.clear();
    this.pendingMulti.clear();
  }

  public destroy(): void {
    // Stop cleanup timer
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
      this.cleanupTimer = null;
    }

    // Reject all pending requests before cleanup
    for (const [_templateId, pending] of this.pending.entries()) {
      clearTimeout(pending.timeoutId);
      pending.reject(new Error('RequestResponseManager destroyed'));
    }

    for (const [_key, pending] of this.pendingMulti.entries()) {
      if (pending.timeoutId) {
        clearTimeout(pending.timeoutId);
      }
      pending.reject(new Error('RequestResponseManager destroyed'));
    }

    this.clear();

    if (this.removeListenerSingle) {
      this.removeListenerSingle();
      this.removeListenerSingle = null;
    }
    if (this.removeListenerMulti) {
      this.removeListenerMulti();
      this.removeListenerMulti = null;
    }
  }

  private cleanupOrphanedRequests(): void {
    const now = Date.now();
    const maxAge = RequestResponseManager.REQUEST_TIMEOUT * 2; // Double the timeout for safety

    // Cleanup single requests
    for (const [templateId, pending] of this.pending.entries()) {
      if (now - pending.createdAt > maxAge) {
        clearTimeout(pending.timeoutId);
        this.pending.delete(templateId);
        pending.reject(new Error(`Request orphaned and cleaned up: templateId ${templateId}`));
      }
    }

    // Cleanup multi requests
    for (const [key, pending] of this.pendingMulti.entries()) {
      if (pending.timeoutId && now - (Date.now() - 30000) > maxAge) {
        clearTimeout(pending.timeoutId);
        this.pendingMulti.delete(key);
        pending.reject(new Error(`Multi-request orphaned and cleaned up: ${key}`));
      }
    }
  }
}
