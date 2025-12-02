import {
  beforeAll,
  describe,
  expect,
  it,
  mock,
  setSystemTime,
  spyOn,
} from 'bun:test';
import { url } from '.';

describe('Test module url:', () => {
  const urlDB = {
    itemByOriginalUrl: mock(() => {}),
    item: mock(() => {}),
    put: mock(() => {}),
  };

  // @ts-expect-error type mismatch
  const server = url(urlDB);

  beforeAll(() => {
    setSystemTime(1234567890);
    process.env['BASE_URL'] = 'http://localhost';
  });

  it('GET /:shortCode should redirect to original link', async () => {
    // @ts-expect-error type mismatch
    spyOn(urlDB, 'item').mockImplementationOnce(params => {
      expect(params).toMatchInlineSnapshot(`"0jl2pg"`);
      return Promise.resolve({
        createdAt: 1234567890,
        expiresAt: 1839367890,
        originalUrl: 'https://example.com',
        shortCode: '0jl2pg',
        ttl: 1839367,
      });
    });

    const response = await server.handle(
      new Request('http://localhost/0jl2pg'),
    );

    expect({
      response: await response.text(),
      status: response.status,
    }).toMatchInlineSnapshot(`
      {
        "response": "",
        "status": 302,
      }
    `);
  });

  it('GET /:shortCode should return 404', async () => {
    // @ts-expect-error type mismatch
    spyOn(urlDB, 'item').mockImplementationOnce(params => {
      expect(params).toMatchInlineSnapshot(`"0jl2pg"`);
      return Promise.resolve(undefined);
    });

    const response = await server.handle(
      new Request('http://localhost/0jl2pg'),
    );

    expect({
      response: await response.text(),
      status: response.status,
    }).toMatchInlineSnapshot(`
      {
        "response": "NOT_FOUND",
        "status": 404,
      }
    `);
  });

  it('POST /shorten should handle creation of a new link', async () => {
    spyOn(Math, 'random').mockImplementationOnce(() => {
      return 0.2405867540740828;
    });

    // @ts-expect-error type mismatch
    spyOn(urlDB, 'itemByOriginalUrl').mockImplementationOnce(params => {
      expect(params).toMatchInlineSnapshot(`"https://example.com"`);
      return Promise.resolve(undefined);
    });

    // @ts-expect-error type mismatch
    spyOn(urlDB, 'item').mockImplementationOnce(params => {
      expect(params).toMatchInlineSnapshot(`"0jl2pg"`);
      return Promise.resolve(undefined);
    });

    // @ts-expect-error type mismatch
    spyOn(urlDB, 'put').mockImplementationOnce(params => {
      expect(params).toMatchInlineSnapshot(`
          {
            "createdAt": 1234567890,
            "expiresAt": 1839367890,
            "originalUrl": "https://example.com",
            "shortCode": "0jl2pg",
            "ttl": 1839367,
          }
        `);
      return Promise.resolve();
    });

    const response = await server.handle(
      new Request('http://localhost/shorten', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: 'https://example.com',
          expiresInDays: 7,
        }),
      }),
    );

    expect({
      response: await response.text(),
      status: response.status,
    }).toMatchInlineSnapshot(`
      {
        "response": "{"shortUrl":"http://localhost/0jl2pg","originalUrl":"https://example.com","expiresAt":1839367890}",
        "status": 200,
      }
    `);
  });

  it('POST /shorten should handle renewal of an existing link', async () => {
    // @ts-expect-error type mismatch
    spyOn(urlDB, 'itemByOriginalUrl').mockImplementationOnce(params => {
      expect(params).toMatchInlineSnapshot(`"https://example.com"`);
      return Promise.resolve({
        createdAt: 1111111111,
        expiresAt: 1211111111,
        originalUrl: 'https://example.com',
        shortCode: '0jl2pg',
        ttl: 1211111,
      });
    });

    // @ts-expect-error type mismatch
    spyOn(urlDB, 'put').mockImplementationOnce(params => {
      expect(params).toMatchInlineSnapshot(`
          {
            "createdAt": 1234567890,
            "expiresAt": 1839367890,
            "originalUrl": "https://example.com",
            "shortCode": "0jl2pg",
            "ttl": 1839367,
          }
        `);
      return Promise.resolve();
    });

    const response = await server.handle(
      new Request('http://localhost/shorten', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: 'https://example.com',
          expiresInDays: 7,
        }),
      }),
    );

    expect({
      response: await response.text(),
      status: response.status,
    }).toMatchInlineSnapshot(`
      {
        "response": "{"shortUrl":"http://localhost/0jl2pg","originalUrl":"https://example.com","expiresAt":1839367890}",
        "status": 200,
      }
    `);
  });
});
