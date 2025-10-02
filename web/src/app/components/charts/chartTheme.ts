import type { ChartingLibraryWidgetOptions, ColorGradient } from 'charting_library';

// --- Helper Functions ---

/**
 * Retrieves the computed value of a CSS custom property.
 * @param variableName The name of the CSS custom property (e.g., '--color-primary-lavender-100').
 * @param fallbackColor A fallback color to return if the CSS variable is not found.
 * @returns The value of the CSS variable or the fallback color.
 */
function getCSSVariableValue(variableName: string, fallbackColor = '#000000'): string {
  if (typeof window === 'undefined') {
    // Return fallback if not in a browser environment (e.g., during SSR)
    return fallbackColor;
  }
  const value = getComputedStyle(document.documentElement).getPropertyValue(variableName.trim());
  return value ? value.trim() : fallbackColor;
}

/**
 * Expands an array of 9 color shades into 19 shades required by the chart.
 * Pattern: [c1,c1, c2,c2, ..., c8,c8, c9,c9,c9]
 * @param shades An array of 9 color strings.
 * @returns A ColorGradient (array of 19 color strings).
 */
function expandShades(shades: string[]): ColorGradient {
  const defaultShade = '#CCCCCC'; // A neutral default for visibility
  // Check if any shade is falsy (empty string, null, undefined) or the default fallback from getCSSVariableValue
  if (shades.some((shade) => !shade || shade === '#000000')) {
    console.warn(
      'expandShades received an array with undefined, empty, or default fallback color values. Check CSS variable names and availability.',
      shades
    );
    return Array(19).fill(defaultShade) as ColorGradient;
  }
  if (shades.length !== 9) {
    console.warn(
      `expandShades expects an array of 9 shades, but received ${shades.length}. Using fallback repetition or default.`
    );
    const expanded = [];
    const source = shades.length > 0 ? shades : [defaultShade];
    for (let i = 0; i < 19; i++) {
      expanded.push(source[i % source.length]);
    }
    return expanded as ColorGradient;
  }
  return [
    shades[0],
    shades[0],
    shades[1],
    shades[1],
    shades[2],
    shades[2],
    shades[3],
    shades[3],
    shades[4],
    shades[4],
    shades[5],
    shades[5],
    shades[6],
    shades[6],
    shades[7],
    shades[7],
    shades[8],
    shades[8],
    shades[8],
  ] as ColorGradient;
}

// --- Palette Definitions (Reading from CSS Variables) ---

/**
 * Constructs the basic 9-shade color palettes by reading values from CSS custom properties.
 * Ensure your CSS (e.g., Tailwind config extended to :root) defines these variables.
 */
function getBasePalettes() {
  // Fallback colors should be distinct enough for debugging if CSS variables are not loading
  return {
    primaryLavender: Array.from({ length: 9 }, (_, i) =>
      getCSSVariableValue(`--color-primary-lavender-${(i + 1) * 100}`, '#d2d6f8')
    ),
    primaryPurple: Array.from({ length: 9 }, (_, i) =>
      getCSSVariableValue(`--color-primary-purple-${(i + 1) * 100}`, '#98a0eb')
    ),
    secondaryAmber: Array.from({ length: 9 }, (_, i) =>
      getCSSVariableValue(`--color-secondary-amber-${(i + 1) * 100}`, '#ffdf99')
    ),
    secondaryPink: Array.from({ length: 9 }, (_, i) =>
      getCSSVariableValue(`--color-secondary-pink-${(i + 1) * 100}`, '#ff99fa')
    ),
    supportingInfo: Array.from({ length: 9 }, (_, i) =>
      getCSSVariableValue(`--color-supporting-information-${(i + 1) * 100}`, '#bfd4f7')
    ),
    neutralColor: Array.from({ length: 9 }, (_, i) =>
      getCSSVariableValue(`--color-neutral-neutral-${(i + 1) * 100}`, '#f0f0f0')
    ),
    // Add other palettes like secondaryCoral, supportingError if they are used for color1-7 overrides
    // For example, if secondaryCoral was used for one of the color overrides:
    // secondaryCoral:  Array.from({ length: 9 }, (_, i) => getCSSVariableValue(`--color-secondary-coral-${(i + 1) * 100}`, '#ffc3bd')),
  };
}

// --- Chart Styling Generation ---

/**
 * Generates the full custom theme definition and common overrides for the TradingView Charting Library.
 * It reads color values from CSS custom properties.
 * @returns An object containing `customThemes` and `commonOverrides`.
 */
export function generateChartStyling(): {
  customThemes: ChartingLibraryWidgetOptions['custom_themes'];
  commonOverrides: Record<string, string | number | boolean>; // Allow boolean/number for overrides
} {
  const basePalettes = getBasePalettes();

  // Log fetched palettes for debugging if CSS variables might be missing
  // console.log("Fetched base palettes from CSS:", basePalettes);

  const colorSchemes = {
    blue: expandShades(basePalettes.primaryLavender), // For color1 (overrides blue) - Mapped to primaryLavender
    grey: expandShades(basePalettes.neutralColor), // For color2 (overrides grey) - Mapped to neutralColor
    red: expandShades(basePalettes.secondaryPink), // For color3 (overrides red) - Mapped to secondaryPink
    green: expandShades(basePalettes.primaryLavender), // For color4 (overrides green) - Mapped to primaryLavender
    orange: expandShades(basePalettes.secondaryAmber), // For color5 (overrides orange)
    purple: expandShades(basePalettes.primaryPurple), // For color6 (overrides purple)
    yellow: expandShades(basePalettes.secondaryAmber), // For color7 (overrides yellow, using Amber as substitute)
  };

  const customThemes: ChartingLibraryWidgetOptions['custom_themes'] = {
    light: {
      color1: colorSchemes.blue,
      color2: colorSchemes.grey,
      color3: colorSchemes.red,
      color4: colorSchemes.green,
      color5: colorSchemes.orange,
      color6: colorSchemes.purple,
      color7: colorSchemes.yellow,
      white: '#f0f0f0', // Hardcoded white for light theme
      black: '#161319', // Hardcoded black for light theme
    },
    dark: {
      color1: colorSchemes.blue,
      color2: colorSchemes.grey,
      color3: colorSchemes.red,
      color4: colorSchemes.green,
      color5: colorSchemes.orange,
      color6: colorSchemes.purple,
      color7: colorSchemes.yellow,
      white: getCSSVariableValue('--color-dark-theme-white', '#FFFFFF'),
      black: getCSSVariableValue('--color-dark-theme-black', '#161319'), // Reads from CSS or falls back
    },
  };

  const commonOverrides: Record<string, string | number | boolean> = {
    // Fallback red/pink for volume down
    'volume.volume.color.0': '#98a0eb', // Fallback green for volume up
    'volume.volume.color.1': '#ff99fa',
  };

  return { customThemes, commonOverrides };
}
