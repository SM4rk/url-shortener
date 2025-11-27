import { t, type Static } from 'elysia';
import { DynamoTable, type DynamoClient } from './DynamoClient';

export const UrlDBItem = t.Object({
  shortCode: t.String(),
  originalUrl: t.String(),
  createdAt: t.Number(),
  expiresAt: t.Number(),
  ttl: t.Number(),
});

export type UrlDBItem = Static<typeof UrlDBItem>;

export class UrlDB {
  constructor(private dynamo: DynamoClient) {}

  async put(item: UrlDBItem): Promise<void> {
    await this.dynamo.put({
      TableName: DynamoTable.URL,
      Item: item,
    });
  }

  async item(shortCode: string): Promise<UrlDBItem | undefined> {
    return (await this.dynamo.get({
      TableName: DynamoTable.URL,
      Key: {
        shortCode,
      },
    })) as UrlDBItem;
  }

  async itemByOriginalUrl(originalUrl: string): Promise<UrlDBItem | undefined> {
    const result = await this.dynamo.query({
      TableName: DynamoTable.URL,
      IndexName: 'originalUrl-index',
      KeyConditionExpression: 'originalUrl = :originalUrl',
      ExpressionAttributeValues: {
        ':originalUrl': originalUrl,
      },
      Limit: 1,
    });

    return (result.Items?.[0] as UrlDBItem) || undefined;
  }
}
