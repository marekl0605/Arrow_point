import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import type * as React from 'react';
import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  data,
  isRouteErrorResponse,
} from 'react-router';
import { getToast } from 'remix-toast';
import { Toaster } from '~/components/ui/sonner';
import { TooltipProvider } from '~/components/ui/tooltip';
import { useToast } from '~/hooks/useToast';
import { getEnv } from '~/utils/env.server';
import type { Route } from './+types/root';

import './app.css';

export const links: Route.LinksFunction = () => [
  // Fonts
  { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
  {
    rel: 'preconnect',
    href: 'https://fonts.gstatic.com',
    crossOrigin: 'anonymous',
  },
  {
    rel: 'stylesheet',
    href: 'https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,100..900;1,100..900&display=swap',
  },
  // Icons
  {
    rel: 'stylesheet',
    href: 'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200',
  },
];

export const loader = async ({ request }: Route.LoaderArgs) => {
  const { toast, headers } = await getToast(request);

  return data({ toast, ENV: getEnv() }, { headers });
};

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
        <script type="text/javascript" src="/datafeeds/udf/dist/bundle.js" />
      </head>
      <body className="h-full w-full bg-dashboard">
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      retry: 1,
      staleTime: 5000,
    },
    mutations: {
      retry: 1,
    },
  },
});

export default function App({ loaderData }: Route.ComponentProps) {
  const { toast } = loaderData;
  useToast(toast);

  return (
    <>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Outlet />
        </TooltipProvider>
        <ReactQueryDevtools initialIsOpen={false} position={'left'} buttonPosition={'top-right'} />
      </QueryClientProvider>
      <script
        // biome-ignore lint/security/noDangerouslySetInnerHtml: This is necessary for having the env variables in the client
        dangerouslySetInnerHTML={{
          __html: `window.process = ${JSON.stringify({
            env: loaderData.ENV,
          })}`,
        }}
      />
      <Toaster />
    </>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = 'Oops!';
  let details = 'An unexpected error occurred.';
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? '404' : 'Error';
    details =
      error.status === 404 ? 'The requested page could not be found.' : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="container mx-auto p-4 pt-16">
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className="w-full overflow-x-auto p-4">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
