import { describe, expect, it, mock } from 'bun:test';
import {
  InternalServerError,
  InvalidCookieSignature,
  InvalidFileType,
  t,
} from 'elysia';
import { ErrorHandler } from './ErrorHandler';

describe('Test ErrorHandler:', () => {
  const logger = {
    info: mock(() => {}),
    error: mock(() => {}),
  };

  it('should handle VALIDATION error', async () => {
    const response = await ErrorHandler(logger)
      .post('/', () => {}, {
        body: t.Object({
          test: t.String(),
        }),
      })
      .handle(
        new Request('http://localhost/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ test: 2 }),
        }),
      );

    expect({
      response: await response.text(),
      status: response.status,
    }).toMatchInlineSnapshot(`
      {
        "response": "{"message":"Validation error","details":"Expected property 'test' to be string but found: 2"}",
        "status": 400,
      }
    `);
  });

  it('should handle NOT_FOUND error', async () => {
    const response = await ErrorHandler(logger).handle(
      new Request('http://localhost/'),
    );

    expect({
      response: await response.text(),
      status: response.status,
    }).toMatchInlineSnapshot(`
      {
        "response": "{"message":"Resource not found"}",
        "status": 404,
      }
    `);
  });

  it('should handle PARSE error', async () => {
    const response = await ErrorHandler(logger)
      .post('/', () => {}, {
        body: t.Object({
          test: t.String(),
        }),
      })
      .handle(
        new Request(`http://localhost/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: '',
        }),
      );

    expect({
      response: await response.text(),
      status: response.status,
    }).toMatchInlineSnapshot(`
      {
        "response": "{"message":"Parse error"}",
        "status": 400,
      }
    `);
  });

  it('should handle unknown error', async () => {
    const response = await ErrorHandler(logger)
      .get('/', () => {
        const errors = [
          new InternalServerError(),
          new InvalidCookieSignature('test'),
          new InvalidFileType('test', 'test'),
          new Error('test'),
        ];
        throw errors[Math.floor(Math.random() * errors.length)];
      })
      .handle(new Request('http://localhost/'));

    expect({
      response: await response.text(),
      status: response.status,
    }).toMatchInlineSnapshot(`
      {
        "response": "{"message":"An unexpected error occurred"}",
        "status": 500,
      }
    `);
  });
});
