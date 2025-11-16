import {
  type CreateTableCommandInput,
  ResourceInUseException,
} from '@aws-sdk/client-dynamodb';
import { DynamoClient, DynamoTable } from '@src/services/db/DynamoClient';

export const TABLES: {
  params: CreateTableCommandInput;
  ttlAttribute?: string;
}[] = [
  {
    params: {
      TableName: DynamoTable.URL,
      AttributeDefinitions: [
        { AttributeName: 'shortCode', AttributeType: 'S' },
        { AttributeName: 'originalUrl', AttributeType: 'S' },
      ],
      KeySchema: [{ AttributeName: 'shortCode', KeyType: 'HASH' }],
      GlobalSecondaryIndexes: [
        {
          IndexName: 'originalUrl-index',
          KeySchema: [{ AttributeName: 'originalUrl', KeyType: 'HASH' }],
          Projection: {
            ProjectionType: 'ALL',
          },
        },
      ],
    },
    ttlAttribute: 'ttl',
  },
];

export const createLocalDynamoTables = async (dynamo: DynamoClient) => {
  await Promise.all(
    TABLES.map(async table => {
      try {
        const output = await dynamo.createTable({
          ...table.params,
          BillingMode: 'PAY_PER_REQUEST',
        });
        console.info(
          `Created table: ${output.TableDescription?.TableArn}: ${output.$metadata.httpStatusCode}`,
        );
      } catch (err) {
        if (err instanceof ResourceInUseException) {
          console.info(`Table ${table.params.TableName} already exists`);
        } else {
          throw new Error(`Failed to create table ${table.params.TableName}`, {
            cause: err,
          });
        }
      }

      if (table.ttlAttribute) {
        try {
          await dynamo.enableTTL({
            TableName: table.params.TableName,
            TimeToLiveSpecification: {
              Enabled: true,
              AttributeName: table.ttlAttribute,
            },
          });
          console.info(
            `TTL enabled on table ${table.params.TableName} with attribute "${table.ttlAttribute}"`,
          );
        } catch (err) {
          console.warn(
            `Failed to enable TTL on table ${table.params.TableName}:`,
            { cause: err },
          );
        }
      }
    }),
  );
};

const dynamo = new DynamoClient();
await createLocalDynamoTables(dynamo);
