import { type ServerWebSocket, serve } from 'bun';
import type { Bar, LibrarySymbolInfo, PeriodParams, ResolutionString } from 'charting_library';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { BodyInit, ResponseInit } from 'undici-types';
import { getErrorMessage } from '../../src/app/utils/error';
const bunyan = require('bunyan');

import {
  SUPPORTED_SYMBOLS,
  SUPPORTED_RESOLUTIONS,
  MOCK_PORT,
  MOCK_WEBSOCKET_PATH,
  MOCK_WEBSOCKET_URL,
} from './config';
import {
  generateHistoricalBars,
  generateTick,
} from './utils';

const log = bunyan.createLogger({ name: 'mock-api' });

/**
 * ========================================
 * TradingView Mock API Server
 * ========================================
 * 
 * This server provides mock data for TradingView charting library with support for:
 * 
 * 1. RESOLUTION TYPES:
 *    - Tick-based: Resolutions ending with 'T' (e.g., '1T', '10T', '100T', '1000T')
 *      * '1T' = Individual ticks (each trade)
 *      * 'NT' = N-tick bars (aggregate N ticks into one bar)
 *    
 *    - Time-based: All other resolutions (e.g., '1', '5', '1S', '5S', 'D', 'W', 'M')
 *      * '1', '5' = Minute intervals
 *      * '1S', '5S' = Second intervals  
 *      * 'D', 'W', 'M' = Day, Week, Month intervals
 * 
 * 2. HISTORICAL DATA:
 *    - Tick-based: Generates ticks and aggregates them into bars based on tick count
 *    - Time-based: Generates bars directly based on time intervals
 * 
 * 3. REAL-TIME DATA:
 *    - Uses RealTimeDataManager to handle live data streaming
 *    - Tick-based: Sends individual ticks or aggregated tick bars
 *    - Time-based: Accumulates ticks and sends time-interval bars
 * 
 * 4. WEBSOCKET PROTOCOL:
 *    - Subscribe: {"action": "SUBSCRIBE", "symbol": "ES", "resolution": "1T"}
 *    - Unsubscribe: {"action": "UNSUBSCRIBE", "symbol": "ES"}
 *    - Tick message: {"type": "tick", "symbol": "ES", "time": 123, "price": 6089.25, "volume": 1, "bid": 6089.0, "ask": 6089.25}
 *    - Bar message: {"type": "1T_BAR", "symbol": "ES", "bar": {...}}
 * 
 * 5. EXTENDING SUPPORT:
 *    - Add new symbols to TICK_CONFIG with their tick sizes
 *    - Add new resolutions to SUPPORTED_RESOLUTIONS
 *    - parseResolution() automatically handles new resolution formats
 */

// Custom Response class for fallback CORS
class ClientResponse extends Response {
  constructor(body: BodyInit | null = '', init?: ResponseInit) {
    super(body, init);
    this.headers.set('Access-Control-Allow-Origin', '*');
    this.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    this.headers.set('Access-Control-Allow-Headers', 'Content-Type, Accept, Origin');
  }
}

// Map to track active WebSocket subscriptions
const subscriptions = new Map<ServerWebSocket<unknown>, Subscription>();

// Create Hono instance for API routes
const app = new Hono();

// Apply Hono CORS middleware
app.use(
  '*',
  cors({
    origin: '*',
    allowMethods: ['GET', 'POST', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Accept', 'Origin'],
  })
);

// Explicit OPTIONS handler
app.options('*', (c) => {
  log.info('Handling OPTIONS request', { path: c.req.path });
  return c.body(null, 204);
});

// Symbol Info Endpoint
app.get('/api/symbolInfo/:symbol', (c) => {
  const symbol = decodeURIComponent(c.req.param('symbol') || '');
  log.info('Symbol request received', { symbol, rawPath: c.req.path });
  if (!symbol) {
    log.warn('Symbol not provided');
    return c.json({ error: 'Symbol not provided' }, { status: 400 });
  }

  try {
    const currentYear = new Date().getFullYear();
    const contractMonth = `Mar ${currentYear + 1}`;
    const mappedSymbol = symbol.toUpperCase();

    const symbolInfo: LibrarySymbolInfo = {
      name: mappedSymbol,
      ticker: mappedSymbol.toUpperCase(),
      description: `${mappedSymbol} Futures, ${contractMonth}`,
      type: 'futures',
      session: '1700F-1600:12345',
      timezone: 'America/Chicago',
      exchange: 'CME',
      listed_exchange: 'CME',
      minmov: 25,
      pricescale: 100,
      has_intraday: true,
      has_daily: true,
      has_weekly_and_monthly: true,
      has_ticks: true,
      has_seconds: true,
      seconds_multipliers: ['1', '5'],
      supported_resolutions: SUPPORTED_RESOLUTIONS,
      currency_code: 'USD',
      format: 'price',
      data_status: 'streaming',
      expired: false,
    };

    log.info({ symbol: mappedSymbol }, 'Symbol info retrieved');
    return c.json(symbolInfo, { status: 200 });
  } catch (error: unknown) {
    const errorMessage = getErrorMessage(error);
    log.error({ symbol, error: errorMessage }, 'Error retrieving symbol info');
    return c.json({ error: errorMessage }, { status: 404 });
  }
});

// Historical Bars Endpoint
app.get('/api/history', (c) => {
  const params = c.req.query();
  const symbol = params.symbol;
  const resolution = params.resolution as ResolutionString;
  const from = Number.parseInt(params.from || '0', 10);
  const to = Number.parseInt(params.to || '0', 10);
  const countBack = Number.parseInt(params.countBack || '100', 10);

  log.info('History request received', {
    symbol,
    resolution,
    from,
    to,
    countBack,
    query: new URL(c.req.url).search,
  });

  if (!symbol) {
    log.warn('Missing symbol parameter');
    return c.json({ error: 'Missing symbol parameter' }, { status: 400 });
  }
  if (!resolution) {
    log.warn('Missing resolution parameter');
    return c.json({ error: 'Missing resolution parameter' }, { status: 400 });
  }
  if (!Number.isFinite(from) || from <= 0) {
    log.warn('Invalid from parameter', { from });
    return c.json({ error: 'Invalid from parameter: must be a positive number' }, { status: 400 });
  }
  if (!Number.isFinite(to) || to <= 0) {
    log.warn('Invalid to parameter', { to });
    return c.json({ error: 'Invalid to parameter: must be a positive number' }, { status: 400 });
  }
  if (!Number.isFinite(countBack) || countBack <= 0) {
    log.warn('Invalid countBack parameter', { countBack });
    return c.json(
      { error: 'Invalid countBack parameter: must be a positive number' },
      { status: 400 }
    );
  }

  try {
    const mappedSymbol = symbol;
    if (!SUPPORTED_SYMBOLS.includes(mappedSymbol.toUpperCase())) {
      log.warn('Unknown symbol for history', { symbol, mappedSymbol });
      throw new Error(`Unknown symbol: ${symbol} (mapped to ${mappedSymbol})`);
    }
    if (!SUPPORTED_RESOLUTIONS.includes(resolution)) {
      log.warn('Unsupported resolution', { resolution, supported: SUPPORTED_RESOLUTIONS });
      throw new Error(
        `Unsupported resolution: ${resolution}. Supported: ${SUPPORTED_RESOLUTIONS.join(', ')}`
      );
    }
    const bars = generateHistoricalBars(mappedSymbol, resolution, {
      from,
      to,
      countBack,
      firstDataRequest: false,
    });
    log.info({ symbol: mappedSymbol, resolution, count: bars.length }, 'Historical bars retrieved');
    return c.json(bars, { status: 200 });
  } catch (error: unknown) {
    const errorMessage = getErrorMessage(error);
    log.error({ symbol, resolution, error: errorMessage }, 'Error retrieving historical bars');
    return c.json({ error: errorMessage }, { status: 400 });
  }
});

// Symbols Search Endpoint (for searchSymbols)
app.get('/api/symbols', (c) => {
  log.info('Symbols search request received');
  const symbols = SUPPORTED_SYMBOLS.map((symbol) => ({
    symbol,
    full_name: `${symbol} Futures`,
    description: `${symbol} Futures, Mar ${new Date().getFullYear() + 1}`,
    exchange: 'CME',
    type: 'futures',
  }));
  return c.json(symbols, { status: 200 });
});

// Interfaces for WebSocket subscriptions and messages
interface WebSocketData {
  action: 'SUBSCRIBE' | 'UNSUBSCRIBE';
  symbol?: string;
  resolution?: ResolutionString;
}

interface Subscription {
  symbol: string;
  resolution: ResolutionString;
  lastBar: Bar | null;
}

// HTTP and WebSocket server
const _server = serve({
  port: MOCK_PORT,
  fetch(req, server) {
    const url = new URL(req.url);
    log.info(
      {
        method: req.method,
        path: url.pathname,
        query: url.search,
        headers: Object.fromEntries(req.headers),
      },
      'HTTP Request'
    );

    // Handle WebSocket upgrade request
    if (
      url.pathname === MOCK_WEBSOCKET_PATH &&
      req.headers.get('upgrade')?.toLowerCase() === 'websocket'
    ) {
      log.info('WebSocket upgrade request received');
      const success = server.upgrade(req);
      if (success) {
        log.info('WebSocket upgrade successful');
        return undefined; // WebSocket handled
      }
      log.error('WebSocket upgrade failed');
      return new ClientResponse('WebSocket upgrade failed', { status: 500 });
    }

    // Handle all HTTP requests with Hono
    return app.fetch(req);
  },
  websocket: {
    open(ws) {
      log.info({ remoteAddress: ws.remoteAddress }, 'WebSocket opened');
      ws.subscribe('ticks');
    },
    message(ws, message) {
      log.info({ message }, 'WebSocket message received');
      try {
        const data = JSON.parse(message as string) as WebSocketData;
        if (data.action === 'SUBSCRIBE') {
          const { symbol, resolution } = data;
          if (!symbol || !resolution) {
            const errorMessage = 'Missing symbol or resolution';
            ws.send(JSON.stringify({ error: errorMessage }));
            log.warn({ symbol, resolution }, errorMessage);
            return;
          }
          const mappedSymbol = symbol;
          if (
            !SUPPORTED_SYMBOLS.includes(mappedSymbol.toUpperCase()) ||
            !SUPPORTED_RESOLUTIONS.includes(resolution)
          ) {
            const errorMessage = `Invalid symbol or resolution: ${symbol}, ${resolution}`;
            ws.send(JSON.stringify({ error: errorMessage }));
            log.warn({ symbol, resolution }, errorMessage);
            return;
          }
          subscriptions.set(ws, { symbol: mappedSymbol, resolution, lastBar: null });
          log.info({ symbol: mappedSymbol, resolution }, 'Subscribed');
        } else if (data.action === 'UNSUBSCRIBE') {
          subscriptions.delete(ws);
          log.info({ symbol: data.symbol }, 'Unsubscribed');
        }
      } catch (error: unknown) {
        const errorMessage = getErrorMessage(error);
        log.error({ error: errorMessage }, 'WebSocket message error');
        ws.send(JSON.stringify({ error: errorMessage }));
      }
    },
    close(ws) {
      subscriptions.delete(ws);
      log.info({ remoteAddress: ws.remoteAddress }, 'WebSocket closed');
    },
  },
});

// Simulate tick stream
setInterval(() => {
  for (const [ws, sub] of subscriptions) {
    const newBar = generateTick(sub.symbol, sub.resolution, sub.lastBar);
    sub.lastBar = newBar;

    // Always send a Bar object for all resolutions (including '1T' and 'tick')
    const message = {
      type: `${sub.resolution}_BAR`,
      symbol: sub.symbol,
      bar: newBar,
    };

    ws.send(JSON.stringify(message));
    log.info({ message }, 'Sent tick');
  }
}, 100);

log.info(`Mock API and WebSocket running at http://localhost:${MOCK_PORT}`);
log.info(`WebSocket at ${MOCK_WEBSOCKET_URL}`);
