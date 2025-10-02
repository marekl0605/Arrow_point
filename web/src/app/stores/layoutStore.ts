import type { DockviewApi } from 'dockview';
import { create } from 'zustand';

interface LayoutStore {
  dockviewApi: DockviewApi | undefined;
  actions: {
    setDockviewApi: (dockviewApi: DockviewApi) => void;
  };
}

const useLayoutStore = create<LayoutStore>((set) => ({
  dockviewApi: undefined,
  actions: {
    setDockviewApi: (api) => set({ dockviewApi: api }),
  },
}));

export const useDockviewApi = () => useLayoutStore((state) => state.dockviewApi);

export const useLayoutActions = () => useLayoutStore((state) => state.actions);
