import type { UrlDB, UrlDBItem } from '@src/services/db/UrlsDB';
import type { UrlModel } from './model';

export class UrlService {
  constructor(private urlsDB: UrlDB) {}

  async generateShortUrl(
    originalUrl: string,
    expiresInDays: number,
  ): Promise<UrlModel.PostShortenResponse> {
    let shortCode = '';
    do {
      shortCode = this.generateShortCode();
    } while (await this.urlsDB.item(shortCode));

    const expiresAtInMiliseconds =
      Date.now() + 24 * 60 * 60 * 1000 * expiresInDays;
    const item: UrlDBItem = {
      shortCode,
      originalUrl,
      createdAt: Date.now(),
      expiresAt: expiresAtInMiliseconds,
      ttl: Math.floor(expiresAtInMiliseconds / 1000),
    };

    await this.urlsDB.put(item);

    return {
      originalUrl,
      shortUrl: `${process.env['BASE_URL']}/${shortCode}`,
      expiresAt: item.expiresAt,
    };
  }

  async getOriginalUrl(shortCode: string): Promise<string | undefined> {
    const item = await this.urlsDB.item(shortCode);
    return item?.originalUrl;
  }

  private generateShortCode(): string {
    return Math.random().toString(36).slice(-6);
  }
}
