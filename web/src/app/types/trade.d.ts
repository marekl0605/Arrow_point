// Trade direction type
export type TradeDirection = 'up' | 'down';

// Trade data structure for Time and Sales
export interface Trade {
  /** ISO string or epoch ms */
  time: string;
  /** Trade price */
  price: number;
  /** Trade quantity */
  quantity: number;
  /** Direction: up-tick (buy) or down-tick (sell) */
  direction: TradeDirection;
  /** Optional: exchange-specific data */
  [key: string]: unknown;
}
