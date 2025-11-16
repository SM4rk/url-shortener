import { cors } from '@elysiajs/cors';
import { openapi } from '@elysiajs/openapi';
import { Elysia } from 'elysia';
import { url } from './modules/url';
import { DynamoClient } from './services/db/DynamoClient';
import { UrlDB } from './services/db/UrlsDB';
import { ErrorHandler } from './services/ErrorHandler';
import { Logger, LogTraffic } from './services/Logger';

const logger = new Logger();
const dynamo = new DynamoClient();
const urlDB = new UrlDB(dynamo);

new Elysia()
  .use(cors())
  .use(openapi())
  .use(ErrorHandler(logger))
  .use(LogTraffic(logger))
  .use(url(urlDB))
  .listen(process.env['PORT']);

console.log(`🚀 Server is running at ${process.env['BASE_URL']}`);
