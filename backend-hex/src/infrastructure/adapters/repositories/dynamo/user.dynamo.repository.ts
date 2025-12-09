import { Injectable } from '@nestjs/common';
import { ddbDocClient } from './dynamo.client';
import { PutCommand, GetCommand, ScanCommand } from '@aws-sdk/lib-dynamodb';

export interface User {
  id: string;
  name: string;
  email: string;
}

@Injectable()
export class DynamoUserRepository {
  private readonly table = process.env.DYNAMO_USERS_TABLE!;

  async findById(id: string): Promise<User | null> {
    const res = await ddbDocClient.send(
      new GetCommand({ TableName: this.table, Key: { id } }),
    );
    return (res.Item as User) ?? null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const scan = await ddbDocClient.send(
      new ScanCommand({
        TableName: this.table,
        FilterExpression: '#e = :e',
        ExpressionAttributeNames: { '#e': 'email' },
        ExpressionAttributeValues: { ':e': email },
      }),
    );
    return (scan.Items?.[0] as User) ?? null;
  }

  async save(user: User): Promise<void> {
    await ddbDocClient.send(
      new PutCommand({
        TableName: this.table,
        Item: user,
      }),
    );
  }
}
