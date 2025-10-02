import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['production', 'development', 'test'] as const),
  SESSION_SECRET: z.string(),
  API_URL: z.string(),
  VITE_WS_TICKER_URL: z.string(),
  VITE_WS_HISTORY_URL: z.string(),
  VITE_WS_ORDER_URL: z.string(),
  VITE_WS_PNL_URL: z.string(),
  VITE_WS_REPO_URL: z.string(),
});

declare global {
  namespace NodeJS {
    interface ProcessEnv extends z.infer<typeof schema> {}
  }
}

export const init = () => {
  const parsed = schema.safeParse(process.env);

  if (!parsed.success) {
    console.error('❌ Invalid environment variables:', parsed.error.flatten().fieldErrors);

    throw new Error('Invalid environment variables');
  }
};

/**
 * This is used in both `entry.server.ts` and `root.tsx` to ensure that
 * the environment variables are set and globally available before the app is
 * started.
 *
 * NOTE: Do *not* add any environment variables in here that you do not wish to
 * be included in the client.
 * @returns all public ENV variables
 */
export function getEnv() {
  return {
    MODE: process.env.NODE_ENV,
    VITE_WS_TICKER_URL: process.env.VITE_WS_TICKER_URL,
    VITE_WS_HISTORY_URL: process.env.VITE_WS_HISTORY_URL,
    VITE_WS_ORDER_URL: process.env.VITE_WS_ORDER_URL,
    VITE_WS_PNL_URL: process.env.VITE_WS_PNL_URL,
    VITE_WS_REPO_URL: process.env.VITE_WS_REPO_URL,
  };
}

type ENV = ReturnType<typeof getEnv>;

declare global {
  var ENV: ENV;
  interface Window {
    ENV: ENV;
  }
}
