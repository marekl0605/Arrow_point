import { useSubmit } from 'react-router';
import { isBracket, isBracketsPrefs } from '~/lib/assertions/brackets';
import { useUpdateUserPreferences, useUserPreferences } from '~/routes/resources+/user-preferences';
import {
  type AddBracket,
  AddBracketSchema,
  type DeleteBracket,
  DeleteBracketSchema,
  type SelectBracket,
  SelectBracketSchema,
  type UpdateBracket,
  UpdateBracketSchema,
} from '~/schemas/brackets';
import type { BracketsPrefs } from '~/types/brackets';
import type { Bracket } from '~/types/order';

/**
 * Returns the next available id.
 * Starts from 1 and finds the first number not already used.
 *
 * @param existingIds - An array of existing ids.
 * @returns The next available id.
 */
const getNextId = (existingIds: number[]): number => {
  const idSet = new Set(existingIds);
  let id = 1;

  while (idSet.has(id)) {
    id++;
  }

  return id;
};

/**
 * Returns the next available bracket name in the format 'Bracket X'.
 * Starts from 1 and finds the first number not already used.
 *
 * @param existingBrackets - An array of existing bracket names.
 * @returns The next available bracket name.
 */
const getNextBracketName = (existingBrackets: string[]): string => {
  const bracketSet = new Set(existingBrackets);

  for (let i = 1; i <= existingBrackets.length + 1; i++) {
    const bracketName = `Bracket ${i}`;
    if (!bracketSet.has(bracketName)) {
      return bracketName;
    }
  }

  return `Bracket ${existingBrackets.length + 1}`;
};

const buildPrefs = (brackets: Bracket[], selectedId: number | null = null): BracketsPrefs => {
  const effectiveSelected = selectedId ?? (brackets.length > 0 ? brackets[0].id : null);
  return {
    selectedBracket: effectiveSelected,
    brackets,
  };
};

export const useBrackets = () => {
  const { userPrefs } = useUserPreferences();

  if (!userPrefs || !userPrefs.domBrackets) {
    return { selectedBracket: null, brackets: [] };
  }

  try {
    const parsedBrackets = JSON.parse(userPrefs.domBrackets);

    if (!isBracketsPrefs(parsedBrackets)) {
      return { selectedBracket: null, brackets: [] };
    }

    const validBrackets = parsedBrackets.brackets.filter((bracket) => isBracket(bracket));
    const selectedBracket = parsedBrackets.selectedBracket
      ? validBrackets.find((bracket) => bracket.id === parsedBrackets.selectedBracket) || null
      : null;

    return {
      selectedBracket,
      brackets: validBrackets,
    };
  } catch {
    return { selectedBracket: null, brackets: [] };
  }
};

export const useBracketActions = () => {
  const { selectedBracket, brackets } = useBrackets();
  const { updateUserPreferences } = useUpdateUserPreferences();

  const bracketIds = brackets.map((bracket) => bracket.id);
  const bracketNames = brackets.map((bracket) => bracket.name);

  const selectBracket = (data: SelectBracket) => {
    const result = SelectBracketSchema.refine((data) => bracketIds.includes(data.id)).safeParse(
      data
    );

    if (!result.success) {
      console.error('Invalid bracket received');
      return;
    }

    const { id } = result.data;
    const newSelectedBracket = brackets.find((bracket) => bracket.id === id) as Bracket;

    // Move selected bracket to the front of the array
    const reorderedBrackets = [
      newSelectedBracket,
      ...brackets.filter((bracket) => bracket.id !== id),
    ];

    updateUserPreferences({ domBrackets: JSON.stringify(buildPrefs(reorderedBrackets, id)) });
  };
  const addBracket = (data: AddBracket) => {
    const result = AddBracketSchema.refine((data) => {
      return data.name ? !bracketNames.includes(data.name) : true;
    }).safeParse(data);

    if (!result.success) {
      console.error('Invalid bracket received');
      return;
    }

    const { name, takeProfit, stopLoss } = result.data;
    const newId = getNextId(bracketIds);

    const newBracket: Bracket = {
      id: newId,
      name: name || getNextBracketName(bracketNames),
      takeProfit,
      stopLoss,
    };

    const newBrackets = [newBracket, ...brackets];

    updateUserPreferences({
      domBrackets: JSON.stringify(buildPrefs(newBrackets, selectedBracket?.id ?? newBracket.id)),
    });
  };

  const updateBracket = (data: UpdateBracket) => {
    const result = UpdateBracketSchema.refine((data) => bracketIds.includes(data.id)).safeParse(
      data
    );

    if (!result.success) {
      console.error('Invalid bracket received');
      return;
    }

    const { id, name, takeProfit, stopLoss } = result.data;

    const newBrackets = brackets.map((bracket) => {
      if (bracket.id !== id) {
        return bracket;
      }
      return {
        ...bracket,
        ...(name !== undefined && { name }),
        ...(takeProfit !== undefined && { takeProfit }),
        ...(stopLoss !== undefined && { stopLoss }),
      };
    });

    updateUserPreferences({
      domBrackets: JSON.stringify(buildPrefs(newBrackets, selectedBracket?.id ?? id)),
    });
  };

  const deleteBracket = (data: DeleteBracket) => {
    const result = DeleteBracketSchema.refine((data) => bracketIds.includes(data.id)).safeParse(
      data
    );

    if (!result.success) {
      console.error('Invalid bracket received.');
      return;
    }

    const { id } = result.data;
    const newBrackets = brackets.filter((bracket) => bracket.id !== id);

    // If we're deleting the selected bracket, set selectedBracket to null or first available
    const newSelectedBracket =
      selectedBracket?.id === id
        ? newBrackets.length > 0
          ? newBrackets[0].id
          : null
        : selectedBracket?.id || null;

    updateUserPreferences({
      domBrackets: JSON.stringify(buildPrefs(newBrackets, newSelectedBracket)),
    });
  };

  return {
    selectedBracket,
    brackets,
    selectBracket,
    addBracket,
    updateBracket,
    deleteBracket,
  };
};
