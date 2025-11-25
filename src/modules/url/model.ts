import { t } from 'elysia';

export namespace UrlModel {
  export const PostShortenBody = t.Object({
    url: t.String({
      minLength: 10,
      format: 'uri',
    }),
    expiresInDays: t.Number({
      minimum: 1,
      maximum: 30,
    }),
  });
  export type PostShortenBody = typeof PostShortenBody.static;

  export const PostShortenResponse = t.Object({
    shortUrl: t.String(),
    originalUrl: t.String(),
    expiresAt: t.Number(),
  });
  export type PostShortenResponse = typeof PostShortenResponse.static;

  export const GetParams = t.Object({
    shortCode: t.String(),
  });
  export type GetParams = typeof GetParams.static;
}
