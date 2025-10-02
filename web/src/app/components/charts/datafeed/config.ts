import type { DatafeedConfiguration, ResolutionString } from 'charting_library';

export const SUPPORTED_RESOLUTIONS: ResolutionString[] = [
  '1T',
  '10T',
  '100T',
  '1000T',
  '1S',
  '5S',
  '1',
  '5',
  '15',
  '60',
  '120',
  '240',
  '480',
  '720',
  'D',
  'W',
  'M',
] as ResolutionString[];

export const API_ENDPOINTS = {
  SYMBOL_INFO: '/api/symbolInfo',
  HISTORY: '/api/history',
  SYMBOLS: '/api/symbols',
  WEBSOCKET: 'ws://localhost:8080/mock-futures-feed',
};

export const CONFIGURATION_DATA: DatafeedConfiguration = {
  supports_marks: true,
  supports_timescale_marks: true,
  supports_time: true,
  exchanges: [
    { value: '', name: 'All Exchanges', desc: 'All Exchanges' },
    { value: 'CME', name: 'CME', desc: 'Chicago Mercantile Exchange' },
    { value: 'CBOT', name: 'CBOT', desc: 'Chicago Board of Trade' },
    { value: 'NYMEX', name: 'NYMEX', desc: 'New York Mercantile Exchange' },
  ],
  symbols_types: [
    { name: 'all', value: 'all' },
    { name: 'Futures', value: 'futures' },
    { name: 'Index', value: 'index' },
  ],
  supported_resolutions: SUPPORTED_RESOLUTIONS,
  currency_codes: ['USD', 'EUR'],
};
