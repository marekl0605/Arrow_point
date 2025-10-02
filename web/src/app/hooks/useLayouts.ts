import { defaultLayouts } from '~/constants/layouts';
import { isLayout, isLayoutPrefs } from '~/lib/assertions/layout';
import { useUpdateUserPreferences, useUserPreferences } from '~/routes/resources+/user-preferences';
import {
  type AddLayout,
  AddLayoutSchema,
  type DeleteLayout,
  DeleteLayoutSchema,
  type SelectLayout,
  SelectLayoutSchema,
  type UpdateLayout,
  UpdateLayoutSchema,
} from '~/schemas/layout';
import type { Layout, LayoutPref } from '~/types/layout';

/**
 * Returns the next available layout name in the format 'Layout X'.
 * Starts from 1 and finds the first number not already used.
 *
 * @param existingLayouts - An array of existing layout names.
 * @returns The next available layout name.
 */
const getNextLayoutName = (existingLayouts: string[]): string => {
  const layoutSet = new Set(existingLayouts);

  for (let i = 1; i <= existingLayouts.length + 1; i++) {
    const layoutName = `Layout ${i}`;
    if (!layoutSet.has(layoutName)) {
      return layoutName;
    }
  }

  return `Layout ${existingLayouts.length + 1}`;
};

export const useLayouts = () => {
  const { userPrefs } = useUserPreferences();

  if (!userPrefs || !userPrefs.layout) {
    return { layout: defaultLayouts[0], userLayouts: [] };
  }

  const parsedLayoutPrefs = JSON.parse(userPrefs.layout);

  if (!isLayoutPrefs(parsedLayoutPrefs)) {
    return { layout: defaultLayouts[0], userLayouts: [] };
  }

  if (!parsedLayoutPrefs.storedLayouts.every((layout) => isLayout(layout))) {
    return { layout: parsedLayoutPrefs.selectedLayout, userLayouts: [] };
  }

  return { layout: parsedLayoutPrefs.selectedLayout, userLayouts: parsedLayoutPrefs.storedLayouts };
};

export const useLayoutActions = () => {
  const { layout, userLayouts } = useLayouts();
  const { updateUserPreferences } = useUpdateUserPreferences();

  const storedLayouts = [...defaultLayouts, ...userLayouts];
  const storedLayoutsTitles = storedLayouts.map((layout) => layout.title);

  const selectLayout = (data: SelectLayout) => {
    const result = SelectLayoutSchema.refine((data) =>
      storedLayoutsTitles.includes(data.title)
    ).safeParse(data);

    if (!result.success) {
      console.error('Invalid layout received');
      return;
    }

    const { title } = result.data;
    const newLayout = storedLayouts.find((layout) => layout.title === title) as Layout;

    const newLayoutPrefs: LayoutPref = {
      selectedLayout: newLayout,
      storedLayouts: userLayouts,
    };

    updateUserPreferences({ layout: JSON.stringify(newLayoutPrefs) });
  };

  const addLayout = (data: AddLayout) => {
    const result = AddLayoutSchema.refine((data) => {
      return data.title ? !storedLayoutsTitles.includes(data.title) : true;
    }).safeParse(data);

    if (!result.success) {
      console.error('Invalid layout received');
      return;
    }

    const { title, dockviewLayout } = result.data;

    const newLayout: Layout = {
      id: crypto.randomUUID(),
      title: title ? title : getNextLayoutName(storedLayoutsTitles),
      dockviewLayout: JSON.parse(dockviewLayout),
    };

    const newLayoutPrefs: LayoutPref = {
      selectedLayout: newLayout,
      storedLayouts: [...userLayouts, newLayout],
    };

    updateUserPreferences({ layout: JSON.stringify(newLayoutPrefs) });
  };

  const deleteLayout = (data: DeleteLayout) => {
    const result = DeleteLayoutSchema.refine(
      (data) => storedLayoutsTitles.includes(data.title) && data.title !== layout.title
    ).safeParse(data);

    if (!result.success) {
      console.error('Invalid layout received');
      return;
    }

    const { title } = result.data;
    const newLayouts = userLayouts.filter((layout) => layout.title !== title);

    const newLayoutPrefs: LayoutPref = {
      selectedLayout: layout,
      storedLayouts: newLayouts,
    };

    updateUserPreferences({ layout: JSON.stringify(newLayoutPrefs) });
  };

  const updateLayout = (data: UpdateLayout) => {
    const result = UpdateLayoutSchema.refine((data) =>
      storedLayouts.map((layout) => layout.id).includes(data.id)
    ).safeParse(data);

    if (!result.success) {
      console.error('Invalid layout received');
      return;
    }

    const { id, title, dockviewLayout } = result.data;

    const newLayouts = userLayouts.map((layout) => {
      if (layout.id !== id) {
        return layout;
      }
      return {
        ...layout,
        ...(dockviewLayout !== undefined && { dockviewLayout: JSON.parse(dockviewLayout) }),
        ...(title !== undefined && { title }),
      };
    });

    const newLayout =
      id === layout.id
        ? {
            id,
            title: title ? title : layout.title,
            dockviewLayout: dockviewLayout ? JSON.parse(dockviewLayout) : layout.dockviewLayout,
          }
        : { ...layout };

    const newLayoutPrefs: LayoutPref = {
      selectedLayout: newLayout,
      storedLayouts: newLayouts,
    };

    updateUserPreferences({ layout: JSON.stringify(newLayoutPrefs) });
  };

  return { selectLayout, addLayout, deleteLayout, updateLayout };
};
