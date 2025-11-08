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

Bun.serve({
  port: 3000,
  routes: {
    "/items/:id": {
      GET: async (req) => {
        const result = await client.send(
          new GetItemCommand({
            TableName: TABLE_NAME,
            Key: {
              id: { S: req.params.id },
            },
          }),
        );

        if (result.Item) return Response.json(result.Item);
        else return new Response("NOT_FOUND", { status: 404 });
      },
    },
    "/items": {
      POST: async (req) => {
        try {
          const body = (await req.json()) as { id: string; name: string };

          await client.send(
            new PutItemCommand({
              TableName: TABLE_NAME,
              Item: {
                id: { S: body.id },
                name: { S: body.name },
              },
            }),
          );

          return new Response("OK", { status: 200 });
        } catch {
          return new Response("BAD_REQUEST", { status: 400 });
        }
      },
    },
  },
});
