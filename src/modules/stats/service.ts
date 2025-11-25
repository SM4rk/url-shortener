import type { UrlDBItem } from '@src/services/db/UrlsDB';
import {
  OpenSearchClient,
  OpenSearchIndex,
} from '@src/services/opensearch/OpenSearchClient';
import type { StatsModel } from './model';

export class StatsService {
  constructor(private openSearch: OpenSearchClient) {}

  async getCountOfAllUrls(): Promise<StatsModel.GetStatsCountResponse> {
    const response = await this.openSearch.count({
      index: OpenSearchIndex.URL.index,
    });

    return {
      count: response.count,
    };
  }

  async getAllHttpsUrlsWithShortCodeWhichStartsWithCharacterA(): Promise<StatsModel.GetStatsUnicornsResponse> {
    const response = await this.openSearch.search({
      index: OpenSearchIndex.URL.index,
      body: {
        query: {
          query_string: {
            query: 'shortCode: a* AND originalUrl: https*',
          },
        },
      },
    });

    return {
      urls: response.hits?.hits?.map(h => h._source) as UrlDBItem[],
    };
  }
}
