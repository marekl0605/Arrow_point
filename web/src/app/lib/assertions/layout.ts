import type { SerializedDockview } from 'dockview';
import type { Layout, LayoutPref } from '~/types/layout';

/**
 * Checks if an object is of type SerializedDockview for a grid-based layout
 * @param obj The object to validate
 * @returns true if the object is of type SerializedDockview, false otherwise
 */
export function isSerializedDockview(obj: unknown): obj is SerializedDockview {
  if (!obj || typeof obj !== 'object') {
    return false;
  }

  const candidate = obj as Record<string, unknown>;

  // Check for required properties based on your provided structure
  if (!('grid' in candidate) || !('panels' in candidate) || !('activeGroup' in candidate)) {
    return false;
  }

  // Verify grid is an object with required properties
  if (!isValidGrid(candidate.grid)) {
    return false;
  }

  // Verify panels is an object
  if (typeof candidate.panels !== 'object' || candidate.panels === null) {
    return false;
  }

  // Validate each panel
  const panels = candidate.panels as Record<string, unknown>;
  for (const panelId in panels) {
    const panel = panels[panelId];
    if (!isValidPanel(panel)) {
      return false;
    }
  }

  // Verify activeGroup is a string
  if (typeof candidate.activeGroup !== 'string') {
    return false;
  }

  return true;
}

/**
 * Checks if an object is a valid Dockview grid structure
 * @param obj The object to validate
 * @returns true if the object has the required grid properties
 */
function isValidGrid(obj: unknown): boolean {
  if (typeof obj !== 'object' || obj === null) {
    return false;
  }

  const grid = obj as Record<string, unknown>;

  // Check for basic grid properties
  if (!('root' in grid) || !('width' in grid) || !('height' in grid) || !('orientation' in grid)) {
    return false;
  }

  // Check that root is an object
  if (typeof grid.root !== 'object' || grid.root === null) {
    return false;
  }

  // Not validating the deep nested structure of root for simplicity

  return true;
}

/**
 * Checks if an object is a valid Dockview panel
 * @param obj The object to validate
 * @returns true if the object has the required panel properties
 */
function isValidPanel(obj: unknown): boolean {
  if (typeof obj !== 'object' || obj === null) {
    return false;
  }

  const panel = obj as Record<string, unknown>;

  // Check for required panel properties based on your structure
  return (
    'id' in panel &&
    'contentComponent' in panel &&
    'tabComponent' in panel &&
    'params' in panel &&
    'title' in panel
  );
}

/**
 * Checks if an object is of type Layout
 * @param obj The object to validate
 * @returns true if the object is of type Layout, false otherwise
 */
export function isLayout(obj: unknown): obj is Layout {
  if (!obj || typeof obj !== 'object') {
    return false;
  }

  const candidate = obj as Record<string, unknown>;

  // Verify id property exists and is a string
  if (!('id' in candidate) || typeof candidate.id !== 'string') {
    return false;
  }

  // Verify title property exists and is a string
  if (!('title' in candidate) || typeof candidate.title !== 'string') {
    return false;
  }

  // Verify dockviewLayout property exists and is a valid SerializedDockview
  if (!('dockviewLayout' in candidate) || !isSerializedDockview(candidate.dockviewLayout)) {
    return false;
  }

  return true;
}

export function isLayoutPrefs(obj: unknown): obj is LayoutPref {
  if (!obj || typeof obj !== 'object') {
    return false;
  }

  if (!('selectedLayout' in obj) || !isLayout(obj.selectedLayout)) {
    return false;
  }

  if (!('storedLayouts' in obj) || !Array.isArray(obj.storedLayouts)) {
    return false;
  }

  return true;
}
