import openapi from '@elysiajs/openapi';
import Elysia from 'elysia';

export const OpenAPI = () =>
  new Elysia().use(
    openapi({
      documentation: {
        info: {
          title: 'URL shortener',
          version: '1.0.0',
        },
      },
    }),
  );
