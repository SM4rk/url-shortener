import { UrlDB } from '@src/services/db/UrlsDB';
import { Elysia } from 'elysia';
import { UrlModel } from './model';
import { UrlService } from './service';

export const url = (urlDB: UrlDB) =>
  new Elysia()
    .decorate({
      urlService: new UrlService(urlDB),
    })
    .post(
      '/shorten',
      async ({ body, urlService }) => {
        return await urlService.generateShortUrl(body.url, body.expiresInDays);
      },
      {
        body: UrlModel.PostShortenBody,
        response: UrlModel.PostShortenResponse,
      },
    )
    .get(
      '/:shortCode',
      async ({ params: { shortCode }, urlService, status, redirect }) => {
        const originalUrl = await urlService.getOriginalUrl(shortCode);

        if (!originalUrl) return status(404);

        return redirect(originalUrl, 302);
      },
      {
        params: UrlModel.GetParams,
      },
    );
