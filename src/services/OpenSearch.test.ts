import { describe, expect, it, mock, spyOn } from 'bun:test';
import { OpenSearch } from './OpenSearch';

describe('Test OpenSearch:', () => {
  const client = {
    search: mock(() => {}),
    count: mock(() => {}),
    bulk: mock(() => {}),
  };
  // @ts-expect-error type mismatch
  const openSearch = new OpenSearch(client);

  it('should search items with query', async () => {
    const params = {
      index: 'test',
      body: {
        query: { match_all: {} },
      },
    };

    // @ts-expect-error type mismatch
    spyOn(client, 'search').mockImplementationOnce(params => {
      expect(params).toMatchInlineSnapshot(`
        {
          "body": {
            "query": {
              "match_all": {},
            },
          },
          "index": "test",
        }
      `);
      return Promise.resolve({ body: { hits: {} } });
    });

    const response = await openSearch.search(params);
    // @ts-expect-error type mismatch
    expect(response).toEqual({ hits: {} });
  });

  it('should count items in selected index', async () => {
    // @ts-expect-error type mismatch
    spyOn(client, 'count').mockImplementationOnce(params => {
      expect(params).toMatchInlineSnapshot(`
        {
          "index": "test",
        }
      `);
      return Promise.resolve({ body: { count: 1 } });
    });

    const response = await openSearch.count({ index: 'test' });
    // @ts-expect-error type mismatch
    expect(response).toEqual({ count: 1 });
  });

  it('should execute bulk action', async () => {
    // @ts-expect-error type mismatch
    spyOn(client, 'bulk').mockImplementationOnce(params => {
      expect(params).toMatchInlineSnapshot(`
        {
          "body": [
            {
              "delete": {
                "_id": "1",
                "_index": "test",
              },
            },
            {
              "delete": {
                "_id": "10",
                "_index": "test1",
              },
            },
          ],
        }
      `);
      return Promise.resolve({});
    });

    await openSearch.bulk([
      {
        delete: { _index: 'test', _id: '1' },
      },
      {
        delete: { _index: 'test1', _id: '10' },
      },
    ]);
  });
});
