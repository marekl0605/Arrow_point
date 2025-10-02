import type {
  ILogger,
  RawWebSocketMessage,
  ReconnectionPolicy,
  WebSocketClientState,
  WebSocketConnectionOptions,
} from '~/services/websockets.client/types';

export class WebSocketConnection {
  private ws: WebSocket | null = null;
  private readonly url: string;
  private logger: ILogger;
  private readonly heartbeatInterval: number;
  private lastHeartbeat: number = Date.now();
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  private reconnectAttempts = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private reconnectionPolicy: ReconnectionPolicy;
  private state: WebSocketClientState = 'CLOSED';
  private isManuallyClosed = false;

  private stateChangeListeners: ((state: WebSocketClientState) => void)[] = [];

  private messageListeners: ((message: RawWebSocketMessage) => void)[] = [];

  public onOpen: (() => void) | null = null;
  public onClose: (() => void) | null = null;

  constructor(options: WebSocketConnectionOptions) {
    this.url = options.url;
    this.logger = options.logger || { log: () => {}, warn: () => {}, error: () => {} };
    this.heartbeatInterval = options.heartbeatInterval || 30000;
    this.reconnectionPolicy = {
      maxRetries: 10,
      initialDelay: 1000,
      maxDelay: 30000,
      shouldReconnect: () => true,
      ...options.reconnectionPolicy,
    };

    this.bindEventHandlers();
  }

  public onStateChange(listener: (state: WebSocketClientState) => void): () => void {
    this.stateChangeListeners.push(listener);
    return () => {
      this.stateChangeListeners = this.stateChangeListeners.filter((l) => l !== listener);
    };
  }

  public getState(): WebSocketClientState {
    return this.state;
  }

  public connect(): void {
    if (this.state === 'OPEN' || this.state === 'CONNECTING') {
      return;
    }

    this.isManuallyClosed = false;
    this.setState('CONNECTING');

    this.ws = new WebSocket(this.url);
    this.ws.onopen = this.handleOpen;
    this.ws.onmessage = this.handleMessage;
    this.ws.onclose = this.handleClose;
    this.ws.onerror = this.handleError;
  }

  public disconnect(): void {
    this.isManuallyClosed = true;
    this.clearTimers();
    this.ws?.close();
    this.setState('CLOSED');
  }

  public send(data: RawWebSocketMessage): void {
    if (!this.ws || this.state !== 'OPEN') {
      this.logger.warn('WebSocketConnection: send() called while not open');
      return;
    }
    try {
      this.ws.send(JSON.stringify(data));
    } catch (error) {
      this.logger.error('WebSocketConnection: Failed to send', error);
    }
  }

  private handleOpen = () => {
    this.reconnectAttempts = 0;
    this.setState('OPEN');
    this.startHeartbeat();
    this.onOpen?.();
  };

  public onMessage(listener: (message: RawWebSocketMessage) => void): () => void {
    this.messageListeners.push(listener);
    return () => {
      this.messageListeners = this.messageListeners.filter((l) => l !== listener);
    };
  }

  private handleMessage = (event: MessageEvent) => {
    this.lastHeartbeat = Date.now();

    let parsed: unknown;
    try {
      parsed = JSON.parse(event.data);
    } catch {
      this.logger.error('WebSocketConnection: Failed to parse message', event.data);
      return;
    }

    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      this.logger.warn('WebSocketConnection: Received invalid message (not a flat object)', parsed);
      return;
    }

    const msg = parsed as RawWebSocketMessage;

    for (const listener of this.messageListeners) {
      try {
        listener(msg);
      } catch (error) {
        this.logger.error('WebSocketConnection: Listener threw error', error);
      }
    }
  };

  private handleClose = () => {
    this.setState('CLOSED');
    this.clearTimers();
    this.onClose?.();

    if (!this.isManuallyClosed && this.reconnectionPolicy.shouldReconnect()) {
      this.scheduleReconnect();
    }
  };

  private handleError = (event: Event) => {
    this.setState('ERROR');
    this.logger.error('WebSocketConnection: Error', event);
  };

  private startHeartbeat() {
    this.clearTimers();
    this.heartbeatTimer = setInterval(() => {
      if (Date.now() - this.lastHeartbeat > this.heartbeatInterval * 2) {
        this.logger.warn('WebSocketConnection: Heartbeat timeout');
        this.ws?.close(1000, 'Heartbeat timeout');
      }
    }, this.heartbeatInterval);
  }

  private clearTimers() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
    }
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
    }
    this.heartbeatTimer = null;
    this.reconnectTimer = null;
  }

  private scheduleReconnect() {
    if (this.reconnectAttempts >= this.reconnectionPolicy.maxRetries) {
      return;
    }

    const delay = Math.min(
      this.reconnectionPolicy.initialDelay * 2 ** this.reconnectAttempts++,
      this.reconnectionPolicy.maxDelay
    );

    this.reconnectTimer = setTimeout(() => this.connect(), delay);
  }

  private setState(newState: WebSocketClientState) {
    if (this.state === newState) {
      return;
    }
    this.logger.log(`WebSocketConnection: ${this.state} → ${newState}`);
    this.state = newState;

    for (const listener of this.stateChangeListeners) {
      try {
        listener(newState);
      } catch (error) {
        this.logger.error('WebSocketConnection: State change listener threw error', error);
      }
    }
  }

  private bindEventHandlers() {
    this.handleOpen = this.handleOpen.bind(this);
    this.handleMessage = this.handleMessage.bind(this);
    this.handleClose = this.handleClose.bind(this);
    this.handleError = this.handleError.bind(this);
  }
}
