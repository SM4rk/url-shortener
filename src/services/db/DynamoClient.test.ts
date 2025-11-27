import { describe, expect, it, spyOn } from 'bun:test';
import { DynamoClient } from './DynamoClient';

describe('Test DynamoClient:', () => {
  const DDDC = DynamoClient.DDDC();
  const dynamoClient = new DynamoClient(DDDC);

  it('should handle get', async () => {
    const item = { id: 'id' };

    spyOn(DDDC, 'send').mockImplementationOnce(params => {
      expect(params).toMatchSnapshot();

      return Promise.resolve({ Item: item });
    });

    const response = await dynamoClient.get({
      TableName: 'Test',
      Key: item,
    });
    expect(response).toEqual(item);
  });

  it('should handle put', async () => {
    spyOn(DDDC, 'send').mockImplementationOnce(params => {
      expect(params).toMatchSnapshot();

      return Promise.resolve();
    });

    await dynamoClient.put({ TableName: 'Test', Item: { id: 'id' } });
  });

  it('should handle query', async () => {
    spyOn(DDDC, 'send').mockImplementationOnce(params => {
      expect(params).toMatchSnapshot();

      return Promise.resolve();
    });

    await dynamoClient.query({
      TableName: 'Test',
      KeyConditionExpression: 'id = :id',
      ExpressionAttributeValues: {
        ':id': 'id',
      },
    });
  });
});
