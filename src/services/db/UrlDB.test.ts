import type {
  PutItemCommandOutput,
  QueryCommandOutput,
} from '@aws-sdk/client-dynamodb';
import { describe, expect, it, spyOn } from 'bun:test';
import { DynamoClient } from './DynamoClient';
import { UrlDB } from './UrlDB';

describe('Test UrlDB:', () => {
  const dynamoClient = new DynamoClient(DynamoClient.DDDC());
  const urlDB = new UrlDB(dynamoClient);

  it('should create item', async () => {
    const item = {
      shortCode: 'shortCode',
      originalUrl: 'originalUrl',
      createdAt: 1234567890,
      expiresAt: 1234567890,
      ttl: 1234567,
    };

    spyOn(dynamoClient, 'put').mockImplementationOnce(params => {
      expect(params).toMatchInlineSnapshot(`
        {
          "Item": {
            "createdAt": 1234567890,
            "expiresAt": 1234567890,
            "originalUrl": "originalUrl",
            "shortCode": "shortCode",
            "ttl": 1234567,
          },
          "TableName": "Url",
        }
      `);
      return Promise.resolve({} as PutItemCommandOutput);
    });

    await urlDB.put(item);
  });

  it('should get item by short code', async () => {
    spyOn(dynamoClient, 'get').mockImplementationOnce(params => {
      expect(params).toMatchInlineSnapshot(`
        {
          "Key": {
            "shortCode": "shortCode",
          },
          "TableName": "Url",
        }
      `);
      return Promise.resolve(undefined);
    });

    const response = await urlDB.item('shortCode');
    expect(response).toEqual(undefined);
  });

  it('should get item by original url', async () => {
    spyOn(dynamoClient, 'query').mockImplementationOnce(params => {
      expect(params).toMatchInlineSnapshot(`
        {
          "ExpressionAttributeValues": {
            ":originalUrl": "originalUrl",
          },
          "IndexName": "originalUrl-index",
          "KeyConditionExpression": "originalUrl = :originalUrl",
          "Limit": 1,
          "TableName": "Url",
        }
      `);
      return Promise.resolve({} as QueryCommandOutput);
    });

    const response = await urlDB.itemByOriginalUrl('originalUrl');
    expect(response).toEqual(undefined);
  });
});
