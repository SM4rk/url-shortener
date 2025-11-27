import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
} from '@aws-sdk/lib-dynamodb';

export const DynamoTable = {
  URL: 'Url',
} as const;

export class DynamoClient {
  constructor(private readonly DDDC: DynamoDBDocumentClient) {}

  static DDDC() {
    const DDC = new DynamoDBClient({
      endpoint: process.env['DYNAMODB_ENDPOINT'],
      region: process.env['AWS_REGION'],
      credentials:
        process.env['AWS_ACCESS_KEY_ID'] && process.env['AWS_SECRET_ACCESS_KEY']
          ? {
              accessKeyId: process.env['AWS_ACCESS_KEY_ID'],
              secretAccessKey: process.env['AWS_SECRET_ACCESS_KEY'],
            }
          : undefined,
    });

    return DynamoDBDocumentClient.from(DDC);
  }

  get = async (...params: ConstructorParameters<typeof GetCommand>) => {
    return this.DDDC.send(new GetCommand(...params)).then(({ Item }) => Item);
  };

  put = async (...params: ConstructorParameters<typeof PutCommand>) => {
    return this.DDDC.send(new PutCommand(...params));
  };

  query = async (...params: ConstructorParameters<typeof QueryCommand>) => {
    return this.DDDC.send(new QueryCommand(...params));
  };
}
