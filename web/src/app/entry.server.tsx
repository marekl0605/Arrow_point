import { isbot } from 'isbot';
import { renderToReadableStream } from 'react-dom/server.bun';
import { type AppLoadContext, type EntryContext, ServerRouter } from 'react-router';
import { getEnv, init } from '~/utils/env.server';

init();
global.ENV = getEnv();

export default async function handleRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  routerContext: EntryContext,
  _loadContext: AppLoadContext
) {
  let shellRendered = false;
  let localResponseStatusCode = responseStatusCode;
  const userAgent = request.headers.get('user-agent');
  const [body] = await Promise.all([
    renderToReadableStream(<ServerRouter context={routerContext} url={request.url} />, {
      onError(error: unknown) {
        localResponseStatusCode = 500;
        if (shellRendered) {
          console.error(error);
        }
      },
    }),
  ]);
  shellRendered = true;

  if ((userAgent && isbot(userAgent)) || routerContext.isSpaMode) {
    await body.allReady;
  }

  responseHeaders.set('Content-Type', 'text/html');
  return new Response(body, {
    headers: responseHeaders,
    status: localResponseStatusCode,
  });
}
