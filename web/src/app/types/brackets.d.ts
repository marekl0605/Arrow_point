import type { Bracket } from '~/types/order';

export type BracketsPrefs = {
  selectedBracket: number | null;
  brackets: Bracket[];
};
