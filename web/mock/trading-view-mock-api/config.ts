// Configuration constants for the TradingView mock API

export const SUPPORTED_SYMBOLS = [
  '6A', '6B', '6C', '6E', '6J', '6M', '6N', '6S',
  'CL', 'E7', 'ES', 'GC', 'GE', 'GF', 'HE', 'HG', 'HO',
  'M2K', 'M6A', 'M6B', 'M6E', 'MCD', 'MCL', 'MES', 'MGC', 'MJY', 'MNQ', 'MYM',
  'NG', 'NQ', 'PA', 'PL', 'QM', 'RTY', 'SI', 'UB', 'YM',
  'ZB', 'ZC', 'ZF', 'ZM', 'ZN', 'ZS', 'ZT', 'ZW'
];

export const SUPPORTED_RESOLUTIONS = [
  '1T', '10T', '100T', '1000T',
  '1S', '5S', '1', '5', '15', '60', 'D', 'W', 'M',
];

export const TICK_CONFIG = {
  '6A': { tickSize: 0.0001, defaultPrice: 0.7500 },
  '6B': { tickSize: 0.0001, defaultPrice: 1.2500 },
  '6C': { tickSize: 0.0001, defaultPrice: 0.7500 },
  '6E': { tickSize: 0.0001, defaultPrice: 1.1000 },
  '6J': { tickSize: 0.000001, defaultPrice: 0.0070 },
  '6M': { tickSize: 0.0001, defaultPrice: 0.8500 },
  '6N': { tickSize: 0.0001, defaultPrice: 0.9000 },
  '6S': { tickSize: 0.0001, defaultPrice: 0.9500 },
  'CL': { tickSize: 0.01, defaultPrice: 80.00 },
  'E7': { tickSize: 0.01, defaultPrice: 80.00 },
  'HO': { tickSize: 0.0001, defaultPrice: 2.5000 },
  'NG': { tickSize: 0.001, defaultPrice: 3.000 },
  'QM': { tickSize: 0.01, defaultPrice: 80.00 },
  'ES': { tickSize: 0.25, defaultPrice: 5000 },
  'NQ': { tickSize: 0.25, defaultPrice: 15000 },
  'RTY': { tickSize: 0.1, defaultPrice: 2000 },
  'YM': { tickSize: 1.0, defaultPrice: 35000 },
  'GC': { tickSize: 0.1, defaultPrice: 2000 },
  'HG': { tickSize: 0.0005, defaultPrice: 4.0000 },
  'PA': { tickSize: 0.05, defaultPrice: 1000 },
  'PL': { tickSize: 0.1, defaultPrice: 1000 },
  'SI': { tickSize: 0.005, defaultPrice: 25.000 },
  'ZC': { tickSize: 0.25, defaultPrice: 500 },
  'ZS': { tickSize: 0.25, defaultPrice: 1200 },
  'ZW': { tickSize: 0.25, defaultPrice: 600 },
  'ZF': { tickSize: 0.125, defaultPrice: 150 },
  'ZM': { tickSize: 0.1, defaultPrice: 400 },
  'ZT': { tickSize: 0.125, defaultPrice: 50 },
  'ZN': { tickSize: 0.015625, defaultPrice: 110 },
  'ZB': { tickSize: 0.03125, defaultPrice: 150 },
  'HE': { tickSize: 0.025, defaultPrice: 100 },
  'GF': { tickSize: 0.025, defaultPrice: 200 },
  'M6A': { tickSize: 0.0001, defaultPrice: 0.7500 },
  'M6B': { tickSize: 0.0001, defaultPrice: 1.2500 },
  'M6E': { tickSize: 0.0001, defaultPrice: 1.1000 },
  'MCD': { tickSize: 0.0001, defaultPrice: 0.7500 },
  'MCL': { tickSize: 0.01, defaultPrice: 80.00 },
  'MES': { tickSize: 0.25, defaultPrice: 5000 },
  'MGC': { tickSize: 0.1, defaultPrice: 2000 },
  'MJY': { tickSize: 0.000001, defaultPrice: 0.0070 },
  'MNQ': { tickSize: 0.25, defaultPrice: 15000 },
  'MYM': { tickSize: 1.0, defaultPrice: 35000 },
  'M2K': { tickSize: 0.1, defaultPrice: 2000 },
  'MHG': { tickSize: 0.0005, defaultPrice: 4.0000 },
  'MHO': { tickSize: 0.0001, defaultPrice: 2.5000 },
  'MNG': { tickSize: 0.001, defaultPrice: 3.000 },
  'PAM': { tickSize: 0.05, defaultPrice: 1000 },
  'PLM': { tickSize: 0.1, defaultPrice: 1000 },
  'SIL': { tickSize: 0.005, defaultPrice: 25.000 },
  'MZC': { tickSize: 0.25, defaultPrice: 500 },
  'MZS': { tickSize: 0.25, defaultPrice: 1200 },
  'MZM': { tickSize: 0.1, defaultPrice: 400 },
  'MZW': { tickSize: 0.25, defaultPrice: 600 },
  'MWN': { tickSize: 0.001, defaultPrice: 3.000 },
};

export const MOCK_PORT = 8080;
export const MOCK_WEBSOCKET_PATH = '/mock-futures-feed';
export const MOCK_WEBSOCKET_URL = `ws://localhost:${MOCK_PORT}${MOCK_WEBSOCKET_PATH}`; 