import type { OpenSearchClient } from '@src/services/opensearch/OpenSearchClient';
import Elysia from 'elysia';
import { StatsModel } from './model';
import { StatsService } from './service';

export const stats = (openSearch: OpenSearchClient) =>
  new Elysia({ prefix: 'stats' })
    .decorate({
      statsService: new StatsService(openSearch),
    })
    .get(
      '/count',
      async ({ statsService }) => {
        return await statsService.getCountOfAllUrls();
      },
      {
        response: StatsModel.GetStatsCountResponse,
      },
    )
    .get(
      '/unicorns',
      async ({ statsService }) => {
        return await statsService.getAllHttpsUrlsWithShortCodeWhichStartsWithCharacterA();
      },
      {
        response: StatsModel.GetStatsUnicornsResponse,
      },
    );
