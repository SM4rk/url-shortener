import {
  DynamoDBClient,
  CreateTableCommand,
  GetItemCommand,
  PutItemCommand,
  ResourceInUseException,
} from "@aws-sdk/client-dynamodb";

const client = new DynamoDBClient({
  endpoint: process.env.DYNAMODB_ENDPOINT,
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

const TABLE_NAME: string = "test";

try {
  await client.send(
    new CreateTableCommand({
      TableName: TABLE_NAME,
      AttributeDefinitions: [{ AttributeName: "id", AttributeType: "S" }],
      KeySchema: [{ AttributeName: "id", KeyType: "HASH" }],
      ProvisionedThroughput: {
        ReadCapacityUnits: 1,
        WriteCapacityUnits: 1,
      },
    }),
  );
} catch (err) {
  // Ignore error if table already exists
  if (err instanceof ResourceInUseException) {
    console.info(`Table already exists`);
  } else {
    throw new Error(`Failed to create table`, { cause: err });
  }
}

import { Elysia, t } from "elysia";
import { cors } from "@elysiajs/cors";
import { openapi } from "@elysiajs/openapi";

new Elysia()
  .use(cors())
  .use(openapi())
  .get(
    "/items/:id",
    async ({ params: { id } }) => {
      const result = await client.send(
        new GetItemCommand({
          TableName: TABLE_NAME,
          Key: {
            id: { S: id },
          },
        }),
      );

      return result.Item;
    },
    {
      params: t.Object({
        id: t.String(),
      }),
    },
  )
  .post(
    "/items",
    async ({ body }) => {
      await client.send(
        new PutItemCommand({
          TableName: TABLE_NAME,
          Item: { id: { S: body.id }, name: { S: body.name } },
        }),
      );
    },
    {
      body: t.Object({
        id: t.String(),
        name: t.String(),
      }),
    },
  )
  .listen(3000);
