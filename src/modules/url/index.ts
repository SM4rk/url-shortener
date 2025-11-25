import { UrlDB } from '@src/services/db/UrlsDB';
import { Elysia, NotFoundError } from 'elysia';
import { UrlModel } from './model';
import { UrlService } from './service';

export const url = (urlDB: UrlDB) =>
  new Elysia({
    detail: {
      tags: ['url'],
    },
  })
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
        detail: {
          description: 'Create short link',
        },
      },
    )
    .get(
      '/:shortCode',
      async ({ params: { shortCode }, urlService, redirect }) => {
        const originalUrl = await urlService.getOriginalUrl(shortCode);

        if (!originalUrl) throw new NotFoundError();

        return redirect(originalUrl, 302);
      },
      {
        params: UrlModel.GetParams,
        detail: {
          description: 'Redirect to original link',
        },
      },
    );
