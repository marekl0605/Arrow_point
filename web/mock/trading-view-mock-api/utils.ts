import { TICK_CONFIG } from './config';
import type { Bar, PeriodParams, TickConfig } from './types';

export function getTickConfig(symbol: string): TickConfig {
  return TICK_CONFIG[symbol.toUpperCase()] || { tickSize: 0.25, defaultPrice: 1000 };
}

export function roundToTick(price: number, tickSize: number): number {
  return Math.round(price / tickSize) * tickSize;
}

// Bar and tick generator helpers
export function generateHistoricalBars(symbol: string, resolution: string, periodParams: PeriodParams): Bar[] {
  const { from, to, countBack } = periodParams;
  const bars: Bar[] = [];
  let currentTime = to * 1000;
  const numBars = Math.min(countBack, 1000);
  const { tickSize, defaultPrice } = getTickConfig(symbol);
  let basePrice = defaultPrice;

  for (let i = 0; i < numBars; i++) {
    if (currentTime < from * 1000) break;
    if (resolution === 'tick' || resolution.endsWith('T')) {
      currentTime -= 60 * 1000;
    } else if (resolution === 'D') {
      currentTime -= 24 * 60 * 60 * 1000;
    } else if (resolution === 'W') {
      currentTime -= 7 * 24 * 60 * 60 * 1000;
    } else if (resolution === 'M') {
      const d = new Date(currentTime);
      d.setMonth(d.getMonth() - 1);
      currentTime = d.getTime();
    } else if (resolution.endsWith('S')) {
      currentTime -= Number.parseInt(resolution.replace('S', ''), 10) * 1000;
    } else {
      currentTime -= Number.parseInt(resolution, 10) * 60 * 1000;
    }
    const open = roundToTick(basePrice, tickSize);
    const tickMove = (Math.floor(Math.random() * 7) - 3) * tickSize;
    const close = roundToTick(open + tickMove, tickSize);
    const high = roundToTick(Math.max(open, close) + tickSize * Math.floor(Math.random() * 2), tickSize);
    const low = roundToTick(Math.min(open, close) - tickSize * Math.floor(Math.random() * 2), tickSize);
    const volume = Math.floor(Math.random() * 1000) + 100;
    bars.unshift({ time: currentTime, open, high, low, close, volume });
    basePrice = close;
  }
  return bars.sort((a, b) => a.time - b.time);
}

export function generateTick(symbol: string, resolution: string, lastBar: Bar | null): Bar {
  const { tickSize, defaultPrice } = getTickConfig(symbol);
  const time = Date.now();
  const base = lastBar ? lastBar.close : defaultPrice;
  const tickMove = (Math.floor(Math.random() * 5) - 2) * tickSize;
  const close = roundToTick(base + tickMove, tickSize);
  const open = base;
  const high = roundToTick(Math.max(open, close) + tickSize * Math.floor(Math.random() * 2), tickSize);
  const low = roundToTick(Math.min(open, close) - tickSize * Math.floor(Math.random() * 2), tickSize);
  const volume = Math.floor(Math.random() * 50) + 10;
  return { time, open, high, low, close, volume };
} 