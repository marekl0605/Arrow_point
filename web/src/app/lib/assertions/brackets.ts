import type { Bracket } from '~/types/order';
import type { BracketsPrefs } from '~/types/brackets';

export function isBracket(obj: unknown): obj is Bracket {
  if (typeof obj !== 'object' || obj === null) {
    return false;
  }

  const o = obj as Record<string, unknown>;

  return (
    typeof o.id === 'number' &&
    typeof o.name === 'string' &&
    typeof o.takeProfit === 'number' &&
    typeof o.stopLoss === 'number'
  );
}

export function isBracketsPrefs(obj: unknown): obj is BracketsPrefs {
  if (!obj || typeof obj !== 'object') {
    return false;
  }

  if (
    !('selectedBracket' in obj) ||
    (obj.selectedBracket !== null && typeof obj.selectedBracket !== 'number')
  ) {
    return false;
  }

  if (!('brackets' in obj) || !Array.isArray(obj.brackets)) {
    return false;
  }

  // Validate each bracket in the array
  return obj.brackets.every((bracket) => isBracket(bracket));
}
