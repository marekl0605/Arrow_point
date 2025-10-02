export interface WebSocketValidationResult {
  isValid: boolean;
  secureUrl: string;
  errors: string[];
  warnings: string[];
}

function validateWebSocketUrl(
  url: string,
  enforceSecure: boolean = import.meta.env.PROD
): WebSocketValidationResult {
  const result: WebSocketValidationResult = {
    isValid: true,
    secureUrl: url,
    errors: [],
    warnings: [],
  };

  if (!url) {
    result.isValid = false;
    result.errors.push('WebSocket URL is required');
    return result;
  }

  // Check if URL is valid WebSocket protocol
  if (!url.startsWith('ws://') && !url.startsWith('wss://')) {
    result.isValid = false;
    result.errors.push('URL must use ws:// or wss:// protocol');
    return result;
  }

  // Enforce secure connections in production
  if (url.startsWith('ws://')) {
    if (enforceSecure) {
      result.isValid = false;
      result.errors.push(
        'Insecure WebSocket connections (ws://) are not allowed in production. Use wss:// instead.'
      );
      return result;
    }
    result.warnings.push(
      'Using insecure WebSocket connection (ws://). Consider upgrading to wss:// for security.'
    );
  }

  // If insecure URL in development, offer secure alternative
  if (url.startsWith('ws://') && !enforceSecure) {
    result.secureUrl = url.replace('ws://', 'wss://');
  }

  try {
    // Validate URL format
    new URL(url);
  } catch (error) {
    result.isValid = false;
    result.errors.push(
      `Invalid URL format: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }

  return result;
}

export function validateWebSocketEnvironment(): Map<string, WebSocketValidationResult> {
  const services = [
    { name: 'market', envVar: 'VITE_WS_TICKER_URL' },
    { name: 'history', envVar: 'VITE_WS_HISTORY_URL' },
    { name: 'order', envVar: 'VITE_WS_ORDER_URL' },
    { name: 'pnl', envVar: 'VITE_WS_PNL_URL' },
    { name: 'repo', envVar: 'VITE_WS_REPO_URL' },
  ];

  const results = new Map<string, WebSocketValidationResult>();

  for (const service of services) {
    const url = import.meta.env[service.envVar];
    const validation = validateWebSocketUrl(url);
    results.set(service.name, validation);

    // Log validation issues
    if (!validation.isValid) {
      console.error(`WebSocket validation failed for ${service.name}:`, validation.errors);
    }
    if (validation.warnings.length > 0) {
      console.warn(`WebSocket warnings for ${service.name}:`, validation.warnings);
    }
  }

  return results;
}

export function validateWebSocketCredentials(): {
  isValid: boolean;
  missing: string[];
  errors: string[];
} {
  const result = {
    isValid: true,
    missing: [] as string[],
    errors: [] as string[],
  };

  const username = import.meta.env.VITE_WS_USERNAME;
  const password = import.meta.env.VITE_WS_PASSWORD;

  if (!username) {
    result.isValid = false;
    result.missing.push('VITE_WS_USERNAME');
  }

  if (!password) {
    result.isValid = false;
    result.missing.push('VITE_WS_PASSWORD');
  }

  if (!result.isValid) {
    result.errors.push(
      `Missing required WebSocket credentials: ${result.missing.join(', ')}. Please set these environment variables for WebSocket authentication.`
    );
  }

  // Security warning for credentials in environment variables
  if (import.meta.env.PROD && (username || password)) {
    result.errors.push(
      'WARNING: WebSocket credentials in environment variables are not secure for production. ' +
        'Consider implementing token-based authentication instead.'
    );
  }

  return result;
}
