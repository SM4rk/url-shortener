import type { OpenSearchClient } from '@src/services/OpenSearchClient';
import Elysia from 'elysia';
import { StatsModel } from './model';
import { StatsService } from './service';

export const stats = (openSearch: OpenSearchClient) =>
  new Elysia({
    prefix: 'stats',
    detail: {
      tags: ['stats'],
    },
  })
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
        detail: {
            description: 'Get count of all links in the database',
        },
      },
    )
    .get(
      '/unicorns',
      async ({ statsService }) => {
        return await statsService.getAllHttpsUrlsWithShortCodeWhichStartsWithCharacterA();
      },
      {
        response: StatsModel.GetStatsUnicornsResponse,
        detail: {
          description:
            'Get all https links with short code which starts with the character a',
        },
      },
    );
