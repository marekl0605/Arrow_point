// Workaround to provide TypeScript support for 'react-dom/server.bun',
// which doesn't include its own type definitions.
declare module 'react-dom/server.bun' {
  export * from 'react-dom/server';
}
