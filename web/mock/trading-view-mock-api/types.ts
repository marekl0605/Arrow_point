/**
 * Trading View Mock API Types
 */

/** OHLCV Bar data structure */
export interface Bar {
  /** Time in milliseconds */
  time: number;
  /** Opening price */
  open: number;
  /** Highest price */
  high: number;
  /** Lowest price */
  low: number;
  /** Closing price */
  close: number;
  /** Volume */
  volume: number;
}

/** Period parameters for historical data requests */
export interface PeriodParams {
  /** Start time (unix timestamp in seconds) */
  from: number;
  /** End time (unix timestamp in seconds) */
  to: number;
  /** Number of bars to return */
  countBack: number;
  /** Whether this is the first data request */
  firstDataRequest?: boolean;
}

/** Tick configuration for a symbol */
export interface TickConfig {
  /** Minimum price movement */
  tickSize: number;
  /** Default price for the symbol */
  defaultPrice: number;
} 