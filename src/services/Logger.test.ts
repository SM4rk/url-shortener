import { describe, expect, it, spyOn } from 'bun:test';
import { Logger, LogTraffic } from './Logger';

describe('Test Logger', () => {
  const logger = new Logger();

  it('should log info', () => {
    spyOn(console, 'info').mockImplementationOnce(msg => {
      expect(msg).toMatchInlineSnapshot(`"info"`);
    });
    logger.info('info');
  });

  it('should log error', () => {
    spyOn(console, 'error').mockImplementationOnce(msg => {
      expect(msg).toMatchInlineSnapshot(`"error"`);
    });

    logger.error('error');
  });

  it('should log traffic', async () => {
    spyOn(logger, 'info').mockImplementationOnce((...params) => {
      expect(params).toMatchInlineSnapshot(`
        [
          {
            "request": {
              "method": "GET",
              "path": "/",
              "query": {
                "query": "test",
              },
            },
          },
          "Request received",
        ]
      `);
    });

    spyOn(logger, 'info').mockImplementationOnce((...params) => {
      expect(params).toMatchInlineSnapshot(`
        [
          {
            "request": {
              "method": "GET",
              "path": "/",
              "query": {
                "query": "test",
              },
            },
            "response": {
              "status": 200,
            },
          },
          "Request completed",
        ]
      `);
    });

    await LogTraffic(logger)
      .get('/', () => {})
      .handle(new Request('http://localhost/?query=test'));
  });
});
