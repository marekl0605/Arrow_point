import { type SerializeOptions, parse, serialize } from 'cookie';

/**
 * Parses the cookies from an incoming Request object.
 *
 * @param request - The Request object containing the cookie header.
 * @returns A record of key-value pairs representing parsed cookies.
 */
export function parseCookies(request: Request): Record<string, string> {
  const cookieHeader = request.headers.get('cookie') ?? '';
  return parse(cookieHeader) as Record<string, string>;
}

/**
 * Retrieves the value of a specific cookie by name from the request.
 *
 * @param request - The Request object containing the cookie header.
 * @param key - The name of the cookie to retrieve.
 * @returns The cookie value if present, otherwise undefined.
 */
export function getCookieValue(request: Request, key: string): string | undefined {
  return parseCookies(request)[key];
}

/**
 * Serializes a cookie with default options.
 *
 * @param name - The name of the cookie.
 * @param value - The value to store in the cookie.
 * @param options - Optional serialization options.
 * @returns A serialized cookie string suitable for a Set-Cookie header.
 */
export function serializeCookie(name: string, value: string, options?: SerializeOptions): string {
  return serialize(name, value, {
    path: '/',
    maxAge: 60 * 60 * 24 * 365, // 1 year
    ...options,
  });
}

/**
 * Creates a cookie string that will remove the cookie from the browser.
 *
 * @param name - The name of the cookie to delete.
 * @returns A serialized cookie string that expires immediately.
 */
export function deleteCookie(name: string): string {
  return serialize(name, '', {
    path: '/',
    maxAge: -1,
  });
}
