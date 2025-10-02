# TradingView Mock Server API Documentation

This document outlines the JSON schemas for the HTTP REST endpoints and WebSocket channels used in the mock server for TradingView Charting Library integration. The schemas are designed to align with the LibrarySymbolInfo interface, ensuring compatibility with TradingView charts and type safety for front-end React applications using TypeScript. Only fields used in the mock server are included in the schemas, with unused fields noted as comments for reference.

## Overview

The mock server provides:

- REST Endpoints: For retrieving symbol information and historical bars.
- WebSocket Channel: For real-time bar updates.
- Purpose: Supports TradingView chart rendering and real-time data streaming in a React application.
- Tech Stack: Built with Bun, Hono, and TypeScript, with CORS enabled for front-end integration.

The server runs on `http://localhost:8080` and WebSocket on `ws://localhost:8080/mock-futures-feed`.

## Supported Symbols and Resolutions

- Symbols: `ES`, `ESM25`, `NQ`, `NQM25`, `CL`, `CLM25`, `GC`, `GCM25`
- Resolutions: `1T`, `10T`, `100T`, `1000T`, `1S`, `5S`, `1`, `5`, `15`, `60`, `D`, `W`, `M`

## JSON Schemas

### 1. LibrarySymbolInfo Schema

This schema defines the structure of symbol information returned by the /api/symbolInfo/:symbol endpoint and used in WebSocket updates. It includes only fields used in the mock server.

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": [
    "name",
    "ticker",
    "description",
    "type",
    "session",
    "timezone",
    "exchange",
    "listed_exchange",
    "minmov",
    "pricescale",
    "has_intraday",
    "has_daily",
    "has_weekly_and_monthly",
    "has_ticks",
    "supported_resolutions",
    "currency_code",
    "format",
    "data_status",
    "expired"
  ],
  "properties": {
    "name": {
      "type": "string",
      "minLength": 1,
      "description": "Symbol name within the exchange (e.g., ES)."
    },
    "ticker": {
      "type": "string",
      "minLength": 1,
      "description": "Unique identifier for the symbol (e.g., ES)."
    },
    "description": {
      "type": "string",
      "minLength": 1,
      "description": "Human-readable description (e.g., ES Futures, Mar 2026)."
    },
    "type": {
      "type": "string",
      "enum": ["futures"],
      "description": "Instrument type, fixed to futures in the mock server."
    },
    "session": {
      "type": "string",
      "pattern": "^\\d{4}F?-\\d{4}:\\d{5}$",
      "description": "Trading hours in exchange timezone (e.g., 1700F-1600:12345)."
    },
    "timezone": {
      "type": "string",
      "description": "Exchange timezone in OlsonDB format (e.g., America/Chicago)."
    },
    "exchange": {
      "type": "string",
      "minLength": 1,
      "description": "Traded exchange (e.g., CME)."
    },
    "listed_exchange": {
      "type": "string",
      "minLength": 1,
      "description": "Listed exchange (e.g., CME)."
    },
    "minmov": {
      "type": "integer",
      "minimum": 1,
      "description": "Minimum price movement in ticks (e.g., 25 for ES)."
    },
    "pricescale": {
      "type": "integer",
      "minimum": 1,
      "description": "Price scaling factor (e.g., 100 for 2 decimal places)."
    },
    "has_intraday": {
      "type": "boolean",
      "description": "Whether intraday data is available."
    },
    "has_daily": {
      "type": "boolean",
      "description": "Whether daily data is available."
    },
    "has_weekly_and_monthly": {
      "type": "boolean",
      "description": "Whether weekly and monthly data is available."
    },
    "has_ticks": {
      "type": "boolean",
      "description": "Whether tick data is available."
    },
    "supported_resolutions": {
      "type": "array",
      "items": {
        "type": "string",
        "enum": ["1T", "10T", "100T", "1000T", "1S", "5S", "1", "5", "15", "60", "D", "W", "M"]
      },
      "description": "Supported resolutions for TradingView’s Resolution drop-down."
    },
    "currency_code": {
      "type": "string",
      "pattern": "^[A-Z]{3}$",
      "description": "Currency code (ISO 4217, e.g., USD)."
    },
    "format": {
      "type": "string",
      "enum": ["price"],
      "description": "Price scale format, fixed to price."
    },
    "data_status": {
      "type": "string",
      "enum": ["streaming"],
      "description": "Data feed status, fixed to streaming."
    },
    "expired": {
      "type": "boolean",
      "description": "Whether the symbol is an expired futures contract."
    }
    // Unused LibrarySymbolInfo fields (available for future use):
    // - base_name: Array of base symbols (e.g., ['NASDAQ:AAPL']).
    // - build_seconds_from_ticks: Whether seconds bars can be built from ticks.
    // - corrections: Session corrections (e.g., 1900F4-2350F4:20181113).
    // - daily_multipliers: Supported daily resolutions (e.g., ['1', '2']).
    // - delay: Data delay in seconds.
    // - exchange_logo: URL for exchange logo.
    // - expiration_date: Unix timestamp for expiration.
    // - fractional: Whether prices are fractional.
    // - has_empty_bars: Whether to generate empty bars for session gaps.
    // - has_seconds: Whether seconds data is available.
    // - intraday_multipliers: Supported intraday resolutions (e.g., ['1', '5']).
    // - library_custom_fields: Additional metadata.
    // - logo_urls: URL(s) for symbol logo(s).
    // - long_description: Longer symbol description.
    // - minmove2: Fraction of a fraction for pricing.
    // - monthly_multipliers: Supported monthly resolutions (e.g., ['1', '6']).
    // - original_currency_code: Original currency of the instrument.
    // - original_unit_id: Unit identifier.
    // - price_source_id: ID of price source.
    // - price_sources: Supported price sources (e.g., [{ id: '1', name: 'Spot Price' }]).
    // - seconds_multipliers: Supported seconds resolutions (e.g., ['1', '5']).
    // - session_display: Session value for UI display.
    // - session_holidays: Holiday dates (e.g., 20251105,20251107).
    // - subsession_id: ID of a subsession.
    // - subsessions: Array of subsession info.
    // - unit_conversion_types: Allowed unit conversion groups.
    // - unit_id: Unit identifier.
    // - variable_tick_size: Dynamic tick size (e.g., '0.01 10 0.02 25 0.05').
    // - visible_plots_set: Supported values (e.g., ohlcv, ohlc, c).
    // - volume_precision: Decimal places for volume.
    // - weekly_multipliers: Supported weekly resolutions (e.g., ['1', '3']).
  },
  "additionalProperties": false
}
```

### 2. Historical Bars Schema

This schema defines the structure of historical bars returned by the /api/history endpoint.

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["bars"],
  "properties": {
    "bars": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["time", "open", "high", "low", "close", "volume"],
        "properties": {
          "time": {
            "type": "integer",
            "description": "Unix timestamp in milliseconds for the bar."
          },
          "open": {
            "type": "number",
            "description": "Opening price, rounded to tick size."
          },
          "high": {
            "type": "number",
            "description": "Highest price, rounded to tick size."
          },
          "low": {
            "type": "number",
            "description": "Lowest price, rounded to tick size."
          },
          "close": {
            "type": "number",
            "description": "Closing price, rounded to tick size."
          },
          "volume": {
            "type": "integer",
            "description": "Trading volume for the bar."
          }
        },
        "additionalProperties": false
      },
      "description": "Array of historical bars for the requested symbol and resolution."
    }
  },
  "additionalProperties": false
}
```

### 3. Symbols Search Schema

This schema defines the structure of the symbol search results returned by the /api/symbols endpoint.

```json 
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "array",
  "items": {
    "type": "object",
    "required": ["symbol", "full_name", "description", "exchange", "type"],
    "properties": {
      "symbol": {
        "type": "string",
        "minLength": 1,
        "description": "Symbol identifier (e.g., ES)."
      },
      "full_name": {
        "type": "string",
        "minLength": 1,
        "description": "Full name of the symbol (e.g., ES Futures)."
      },
      "description": {
        "type": "string",
        "minLength": 1,
        "description": "Human-readable description (e.g., ES Futures, Mar 2026)."
      },
      "exchange": {
        "type": "string",
        "minLength": 1,
        "description": "Exchange name (e.g., CME)."
      },
      "type": {
        "type": "string",
        "enum": ["futures"],
        "description": "Instrument type, fixed to futures."
      }
    },
    "additionalProperties": false
  }
}
```

### 4. WebSocket Subscription Schema

This schema defines the structure of WebSocket messages for subscribing to and receiving real-time bar updates.

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "oneOf": [
    {
      "description": "Subscription request",
      "required": ["action", "symbol", "resolution"],
      "properties": {
        "action": {
          "type": "string",
          "enum": ["SUBSCRIBE", "UNSUBSCRIBE"],
          "description": "Action to subscribe or unsubscribe."
        },
        "symbol": {
          "type": "string",
          "minLength": 1,
          "description": "Symbol to subscribe to (e.g., ES)."
        },
        "resolution": {
          "type": "string",
          "enum": ["1T", "10T", "100T", "1000T", "1S", "5S", "1", "5", "15", "60", "D", "W", "M"],
          "description": "Resolution for bar updates."
        }
      },
      "additionalProperties": false
    },
    {
      "description": "Error response",
      "required": ["error"],
      "properties": {
        "error": {
          "type": "string",
          "description": "Error message for invalid subscription."
        }
      },
      "additionalProperties": false
    },
    {
      "description": "Real-time bar update",
      "required": ["type", "symbol", "bar"],
      "properties": {
        "type": {
          "type": "string",
          "pattern": "^(1T|10T|100T|1000T|1S|5S|1|5|15|60|D|W|M)_BAR$",
          "description": "Type of update (e.g., 1T_BAR)."
        },
        "symbol": {
          "type": "string",
          "minLength": 1,
          "description": "Symbol for the bar update (e.g., ES)."
        },
        "bar": {
          "type": "object",
          "required": ["time", "open", "high", "low", "close", "volume"],
          "properties": {
            "time": {
              "type": "integer",
              "description": "Unix timestamp in milliseconds."
            },
            "open": {
              "type": "number",
              "description": "Opening price, rounded to tick size."
            },
            "high": {
              "type": "number",
              "description": "Highest price, rounded to tick size."
            },
            "low": {
              "type": "number",
              "description": "Lowest price, rounded to tick size."
            },
            "close": {
              "type": "number",
              "description": "Closing price, rounded to tick size."
            },
            "volume": {
              "type": "integer",
              "description": "Trading volume."
            }
          },
          "additionalProperties": false
        }
      },
      "additionalProperties": false
    }
  ]
}
```

## API Endpoints

### GET /api/symbolInfo/:symbol

*Description*: Retrieves symbol information for a given symbol.
*Parameters*:

- `symbol` (path): Symbol identifier (e.g., ES, CME_MINI:ES).

*Response*:

- 200: Returns a LibrarySymbolInfo object.
- 400: { error: "Symbol not provided" }
- 404: { error: "Unknown symbol: `<symbol>` (mapped to `<mappedSymbol>`)" }

Example:

```bash
curl http://localhost:8080/api/symbolInfo/ES
```

### GET /api/history

Description: Retrieves historical bars for a symbol and resolution.

Query Parameters:

- `symbol` (string, required): Symbol identifier (e.g., ES).
- `resolution` (string, required): Resolution (e.g., 1, D).
- `from` (integer, required): Start timestamp in seconds.
- `to` (integer, required): End timestamp in seconds.
- `countBack` (integer, required): Number of bars to retrieve.

Response:
200: Returns a Historical Bars object.
400: { error: "Missing `<parameter>` parameter" } or { error: "Invalid `<parameter>` parameter: must be a positive number" }
400: { error: "Unsupported resolution: `<resolution>`. Supported: `<supported_resolutions>`" }

Example:

```bash

curl "<http://localhost:8080/api/history?symbol=ES&resolution=D&from=1697059200&to=1697145600&countBack=100>"

```

### GET /api/symbols

Description: Retrieves a list of supported symbols for search.
Response:

- 200: Returns an array of Symbols Search objects.
- 400: { error: "Missing `<parameter>` parameter" } or { error: "Invalid `<parameter>` parameter: must be a positive number" }

Example:

```bash
curl <http://localhost:8080/api/symbols>
```

### WebSocket ws://localhost:8080/mock-futures-feed

*Description*: Subscribes to real-time bar updates for a symbol and resolution.

#### *Messages*

*Subscribe*:

```json
{ "action": "SUBSCRIBE", "symbol": "ES", "resolution": "1T" }
```

*Unsubscribe*:

```json
{ "action": "UNSUBSCRIBE", "symbol": "ES" }
```

*Update*:

```json
{ "type": "<resolution>_BAR", "symbol": "ES", "bar": { "time": 1697059200000, "open": 5000, "high": 5000.5, "low": 4999.5, "close": 5000.25, "volume": 100 } }
```

*Error*:

```json
{ "error": "Invalid symbol or resolution" }
```

*Example*:

```javascript
ws.onopen = () => ws.send(JSON.stringify({ action: 'SUBSCRIBE', symbol: 'ES', resolution: '1T' }));
ws.onmessage = (event) => console.log(JSON.parse(event.data));
```
