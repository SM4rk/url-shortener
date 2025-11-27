import { cors } from '@elysiajs/cors';
import { Elysia } from 'elysia';
import { stats } from './modules/stats';
import { url } from './modules/url';
import { DynamoClient } from './services/db/DynamoClient';
import { UrlDB } from './services/db/UrlDB';
import { ErrorHandler } from './services/ErrorHandler';
import { Logger, LogTraffic } from './services/Logger';
import { OpenAPI } from './services/OpenAPI';
import { OpenSearchClient } from './services/OpenSearchClient';

const logger = new Logger();
const dynamo = new DynamoClient(DynamoClient.DDDC());
const urlDB = new UrlDB(dynamo);
const openSearch = new OpenSearchClient();

new Elysia()
  .use(cors())
  .use(OpenAPI)
  .use(ErrorHandler(logger))
  .use(LogTraffic(logger))
  .use(url(urlDB))
  .use(stats(openSearch))
  .listen(process.env['PORT']);

console.log(`🚀 Server is running at ${process.env['BASE_URL']}`);
