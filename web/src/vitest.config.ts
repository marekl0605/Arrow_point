import { loadEnv } from 'vite';
import tsconfigPaths from 'vite-tsconfig-paths';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => {
  return {
    plugins: [tsconfigPaths()],
    test: {
      globals: true,
      env: loadEnv(mode, process.cwd(), ''),
      environment: 'jsdom',
      setupFiles: ['./tests/setup.ts'],
      include: ['./tests/**/*.test.{ts,tsx}', './app/**/*.test.{ts,tsx}'],
      exclude: [
        '**/{node_modules,public,mock,build}/**',
        '**/.{idea,git,cache,output,temp,husky,react-router}/**',
      ],
      coverage: {
        include: ['app/**/*.{ts,tsx}'],
        reporter: ['text'],
        reportOnFailure: true,
        exclude: [
          'node_modules/',
          'tests/',
          '**/*.d.ts',
          'build/',
          'public/',
          '**/*.config.{js,ts}',
          '**/vite.config.ts',
          'app/entry.client.tsx',
          'app/entry.server.tsx',
          'app/root.tsx',
        ],
        all: false,
      },
    },
  };
});
