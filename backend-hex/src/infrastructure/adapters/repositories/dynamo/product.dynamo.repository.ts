import { Injectable, Logger } from '@nestjs/common';
import { ProductRepositoryPort } from '../../../../domain/ports/product.repository.port';
import { Product, Category } from '../../../../domain/entities/product.entity';
import { ddbDocClient } from './dynamo.client';
import { ScanCommand, GetCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';

@Injectable()
export class DynamoProductRepository implements ProductRepositoryPort {
  private get table() {
    const table = process.env.DYNAMO_PRODUCTS_TABLE;
    Logger.log(`📦 DynamoProductRepository using table: ${table}`);
    return table ?? 'Products';
  }

  async findAll({
    page,
    limit,
    category,
  }: {
    page: number;
    limit: number;
    category?: Category;
  }) {
    Logger.log(`🔍 Scanning table: ${this.table}`);

    const params: any = { TableName: this.table };
    if (category) {
      params.FilterExpression = '#cat = :cat';
      params.ExpressionAttributeNames = { '#cat': 'category' };
      params.ExpressionAttributeValues = { ':cat': category };
    }

    const result = await ddbDocClient.send(new ScanCommand(params));
    const items = (result.Items as Product[]) ?? [];
    const total = items.length;
    const start = (page - 1) * limit;
    const data = items.slice(start, start + limit);
    return { data, total };
  }

  async findById(id: string) {
    Logger.log(`🔎 GetCommand from ${this.table} id=${id}`);
    const res = await ddbDocClient.send(
      new GetCommand({ TableName: this.table, Key: { id } }),
    );
    return (res.Item as Product) ?? null;
  }

  async decrementStock(productId: string, qty: number) {
    Logger.log(
      `🧮 UpdateCommand on ${this.table}, productId=${productId}, qty=${qty}`,
    );
    await ddbDocClient.send(
      new UpdateCommand({
        TableName: this.table,
        Key: { id: productId },
        UpdateExpression: 'SET stock = stock - :q',
        ConditionExpression: 'stock >= :q',
        ExpressionAttributeValues: { ':q': qty },
      }),
    );
  }
}
