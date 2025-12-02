import { describe, expect, it, mock, spyOn } from 'bun:test';
import { stats } from '.';

describe('Test module stats:', () => {
  const openSearch = {
    search: mock(() => {}),
    count: mock(() => {}),
  };
  // @ts-expect-error type mismatch
  const server = stats(openSearch);

  it('should handle GET /stats/count', async () => {
    // @ts-expect-error type mismatch
    spyOn(openSearch, 'count').mockImplementationOnce(params => {
      expect(params).toMatchInlineSnapshot(`
              {
                "index": "url-index",
              }
            `);
      return Promise.resolve({ count: 2 });
    });

    const response = await server.handle(
      new Request('http://localhost/stats/count'),
    );
    expect({
      response: await response.text(),
      status: response.status,
    }).toMatchInlineSnapshot(`
          {
            "response": "{"count":2}",
            "status": 200,
          }
        `);
  });

  it('should handle GET /stats/unicorns', async () => {
    // @ts-expect-error type mismatch
    spyOn(openSearch, 'search').mockImplementationOnce(params => {
      expect(params).toMatchInlineSnapshot(`
              {
                "body": {
                  "query": {
                    "query_string": {
                      "query": "shortCode: a* AND originalUrl: https*",
                    },
                  },
                },
                "index": "url-index",
              }
            `);
      return Promise.resolve({ hits: { hits: [] } });
    });

    const response = await server.handle(
      new Request('http://localhost/stats/unicorns'),
    );
    expect({
      response: await response.text(),
      status: response.status,
    }).toMatchInlineSnapshot(`
          {
            "response": "{"urls":[]}",
            "status": 200,
          }
        `);
  });
});
