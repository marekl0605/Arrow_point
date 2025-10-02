export default {
  '*.{js,jsx,ts,tsx}': ['bunx biome lint --write --unsafe', 'bunx biome format --write'],
  '*.css': ['bunx biome lint --apply', 'bunx biome format --write'],
};
