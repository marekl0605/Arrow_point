import type { SerializedDockview } from 'dockview';

export interface Layout {
  id: string;
  title: string;
  dockviewLayout: SerializedDockview;
}

export interface LayoutPref {
  selectedLayout: Layout;
  storedLayouts: Layout[];
}
