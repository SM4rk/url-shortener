import { UrlDBItem } from '@src/services/db/UrlsDB';
import { t } from 'elysia';

export namespace StatsModel {
  export const GetStatsCountResponse = t.Object({
    count: t.Number(),
  });
  export type GetStatsCountResponse = typeof GetStatsCountResponse.static;

  export const GetStatsUnicornsResponse = t.Object({
    urls: t.Array(UrlDBItem),
  });
  export type GetStatsUnicornsResponse = typeof GetStatsUnicornsResponse.static;
}
