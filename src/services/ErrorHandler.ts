import Elysia, { t } from 'elysia';
import type { Logger } from './Logger';

export const ErrorResponse = t.Object({
  message: t.String(),
  details: t.Optional(t.String()),
});
export type ErrorResponse = typeof ErrorResponse.static;

export const ErrorHandler = (logger: Logger) =>
  new Elysia().onError(
    { as: 'global' },
    ({ error, code, path, query, request, headers, set }) => {
      switch (code) {
        case 'VALIDATION':
          set.status = 400;
          return {
            message: 'Validation error',
            details: error.message,
          };

        case 'PARSE':
          set.status = 400;
          return {
            message: 'Parse error',
            details: error.message,
          };

        case 'NOT_FOUND':
          set.status = 404;
          return {
            message: 'Resource not found',
          };

        default:
          logger.error(
            error,
            {
              code,
              'user-agent': headers['user-agent'],
              method: request.method,
              path,
              query,
            },
            'Server error',
          );

          set.status = 500;
          return {
            message: 'An unexpected error occurred',
          };
      }
    },
  );
