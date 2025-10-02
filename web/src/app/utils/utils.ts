import { format } from 'date-fns';
import { DEFAULT_USER_PREFS } from '~/constants/user-preferences';
import type { UserPreferences } from '~/types/user-preferences';

export function pick<T extends object, K extends keyof T>(obj: T, keys: readonly K[]): Pick<T, K> {
  return keys.reduce(
    (acc, key) => {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        acc[key] = obj[key];
      }
      return acc;
    },
    {} as Pick<T, K>
  );
}

/**
 * Masks all characters in a string except for the last four.
 *
 * If the input string has 4 or fewer characters, it is returned unchanged.
 * Otherwise, all but the last four characters are replaced with asterisks (*).
 *
 * @param input - The string to be masked.
 * @returns A masked version of the input string, keeping the last 4 characters visible.
 */
export function maskString(input: string): string {
  if (input.length <= 4) {
    return input;
  }
  const visiblePart = input.slice(-4);
  const maskedPart = '*'.repeat(input.length - 4);
  return maskedPart + visiblePart;
}

export function countDecimals(number: number) {
  const str = number.toString();

  if (str.indexOf('.') === -1) {
    return 0;
  }

  const decimalPart = str.split('.')[1];
  const trimmedDecimals = decimalPart.replace(/0+$/, '');

  return trimmedDecimals.length;
}

export function fromUnixWithMicroseconds(seconds: number, microseconds = 0): Date {
  const millis = seconds * 1000 + Math.floor(microseconds / 1000);
  return new Date(millis);
}

export function formatUnixNs(
  unixNs: bigint | number,
  formatType: UserPreferences['tnsTimeFormat'] = DEFAULT_USER_PREFS.tnsTimeFormat
): string {
  const nsBigInt = typeof unixNs === 'number' ? BigInt(unixNs) : unixNs;

  const ms = nsBigInt / 1_000_000n;
  const date = new Date(Number(ms));

  switch (formatType) {
    case 'full': {
      const nsRemainder = nsBigInt % 1_000_000_000n;
      const nsString = nsRemainder.toString().padStart(9, '0');

      const base = format(date, 'HH:mm:ss');

      return `${base}.${nsString}`;
    }
    case 'hh:mm:ss':
      return format(date, 'HH:mm:ss');

    case 'mm:ss':
      return format(date, 'mm:ss');
  }
}

export function formatPrice(
  price: string,
  format: UserPreferences['tnsPriceFormat'] = DEFAULT_USER_PREFS.tnsPriceFormat
) {
  const [integerPart, decimalPart] = price.split('.');

  if (format === 'all') {
    return price.toString();
  }

  const n = Number(format);
  if (integerPart.length <= n) {
    return price.toString();
  }

  const trimmedInteger = integerPart.slice(-n);
  return decimalPart ? `${trimmedInteger}.${decimalPart}` : trimmedInteger;
}

export function setTimeout<T>(
  delay: number,
  fn: () => T,
  options: { signal: AbortSignal }
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timerId = window.setTimeout(() => {
      if (options.signal.aborted) {
        reject(new DOMException('Aborted', 'AbortError'));
        return;
      }
      try {
        resolve(fn());
      } catch (error) {
        reject(error);
      }
    }, delay);

    options.signal.addEventListener(
      'abort',
      () => {
        window.clearTimeout(timerId);
        reject(new DOMException('Aborted', 'AbortError'));
      },
      { once: true }
    );
  });
}
