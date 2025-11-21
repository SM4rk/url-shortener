import { AttributeValue } from '@aws-sdk/client-dynamodb';
import { unmarshall } from '@aws-sdk/util-dynamodb';
import type { UrlDBItem } from '@src/services/db/UrlsDB';
import {
  OpenSearchClient,
  OpenSearchIndex,
} from '@src/services/opensearch/OpenSearchClient';
import type {
  DynamoDBRecord,
  DynamoDBStreamEvent,
  DynamoDBStreamHandler,
} from 'aws-lambda';

const openSearchClient = new OpenSearchClient();

export const handler: DynamoDBStreamHandler = async (
  event: DynamoDBStreamEvent,
) => {
  return syncOpenSearch(event, openSearchClient);
};

export async function syncOpenSearch(
  event: DynamoDBStreamEvent,
  openSearchClient: OpenSearchClient,
): Promise<void> {
  const records = new Map<string, DynamoDBRecord>();
  // Group same events and use the latest one
  for (const eR of event.Records) {
    // Key is stringified object, passing object directly would store the reference
    records.set(JSON.stringify(eR.dynamodb?.Keys), eR);
  }

  const bulkItems = [];
  for (const r of records.values()) {
    const keys = unmarshall(r.dynamodb?.Keys as Record<string, AttributeValue>);

    console.log(keys);

    if (r.eventName === 'REMOVE') {
      bulkItems.push({
        delete: { _index: OpenSearchIndex.URL.index, _id: keys['shortCode'] },
      });
      continue;
    }

    const item = unmarshall(
      r.dynamodb?.NewImage as Record<string, AttributeValue>,
    ) as UrlDBItem;
    bulkItems.push({
      index: { _index: OpenSearchIndex.URL.index, _id: keys['shortCode'] },
    });
    bulkItems.push(item);
  }

  const res = await openSearchClient.bulk(bulkItems);
  if (res.body.errors) {
    throw `Failed to sync one or more records with OpenSearch`;
  }
}
