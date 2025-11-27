import { defaultProvider } from '@aws-sdk/credential-provider-node';
import { Client } from '@opensearch-project/opensearch';
import type {
  Bulk_RequestBody,
  Bulk_Response,
  Count_Request,
  Count_ResponseBody,
  Search_Request,
  Search_ResponseBody,
} from '@opensearch-project/opensearch/api/index.js';
import { AwsSigv4Signer } from '@opensearch-project/opensearch/aws';
import { UrlDBItem } from './db/UrlDB';

export const OpenSearchIndex = {
  URL: {
    index: 'url-index',
    itemType: UrlDBItem,
  },
} as const;

export class OpenSearch {
  constructor(private readonly client: Client) {}

  static Client() {
    return new Client({
      node: process.env['OPENSEARCH_ENDPOINT'],
      ...AwsSigv4Signer({
        region: 'us-east-1',
        getCredentials: () => {
          const credentialsProvider = defaultProvider();
          return credentialsProvider();
        },
      }),
    });
  }

  async bulk(body: Bulk_RequestBody): Promise<Bulk_Response> {
    return await this.client.bulk({ body });
  }

  async search(params: Search_Request): Promise<Search_ResponseBody> {
    return await this.client.search(params).then(({ body }) => body);
  }

  async count(params: Count_Request): Promise<Count_ResponseBody> {
    return await this.client.count(params).then(({ body }) => body);
  }
}
