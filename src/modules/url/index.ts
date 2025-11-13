import { Elysia, t } from "elysia";
import { UrlService } from "./service";
import { UrlModel } from "./model";
import { UrlDB } from "@src/services/db/UrlsDB";

export const url = (urlsDB: UrlDB) =>
  new Elysia()
    .decorate({
      urlService: new UrlService(urlsDB),
    })
    .post(
      "/shorten",
      async ({ body, urlService }) => {
        return await urlService.generateShortUrl(body.url, body.expiresInDays);
      },
      {
        body: UrlModel.shortenBody,
        response: UrlModel.shortenResponse,
      },
    )
    .get(
      "/:shortCode",
      async ({ params: { shortCode }, urlService, status, redirect }) => {
        const originalUrl = await urlService.getOriginalUrl(shortCode);

        if (!originalUrl) return status(404);

        return redirect(originalUrl, 302);
      },
      {
        params: t.Object({
          shortCode: t.String(),
        }),
      },
    );
