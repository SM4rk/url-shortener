import {
  CreateTableCommand,
  DynamoDBClient,
  UpdateTimeToLiveCommand,
} from '@aws-sdk/client-dynamodb';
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
  private readonly DDC: DynamoDBClient;
  private readonly DDDC: DynamoDBDocumentClient;

  constructor() {
    this.DDC = new DynamoDBClient({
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

    this.DDDC = DynamoDBDocumentClient.from(this.DDC);
  }

  createTable = async (
    ...params: ConstructorParameters<typeof CreateTableCommand>
  ) => {
    return this.DDC.send(new CreateTableCommand(...params));
  };

  enableTTL = async (
    ...params: ConstructorParameters<typeof UpdateTimeToLiveCommand>
  ) => {
    return this.DDC.send(new UpdateTimeToLiveCommand(...params));
  };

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
