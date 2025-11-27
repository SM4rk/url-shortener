import { Elysia } from 'elysia';

export class Logger {
  info(...params: unknown[]) {
    console.info(...params);
  }

  error(...params: unknown[]) {
    console.error(...params);
  }
}

export const LogTraffic = (logger: Logger) =>
  new Elysia()
    .onBeforeHandle({ as: 'global' }, context => {
      logger.info(
        {
          request: {
            path: context.path,
            query: context.query,
            method: context.request.method,
          },
        },
        'Request received',
      );
    })
    .onAfterResponse({ as: 'global' }, context => {
      logger.info(
        {
          request: {
            path: context.path,
            query: context.query,
            method: context.request.method,
          },
          response: {
            status: context.set.status,
          },
        },
        'Request completed',
      );
    });
