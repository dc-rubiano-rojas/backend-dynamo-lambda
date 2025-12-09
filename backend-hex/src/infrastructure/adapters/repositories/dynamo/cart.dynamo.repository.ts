import { Injectable } from '@nestjs/common';
import { CartRepositoryPort } from '../../../../domain/ports/cart.repository.port';
import { CartItem } from '../../../../domain/entities/cart-item.entity';
import { ddbDocClient } from './dynamo.client';
import { GetCommand, PutCommand, DeleteCommand } from '@aws-sdk/lib-dynamodb';

@Injectable()
export class DynamoCartRepository implements CartRepositoryPort {
  private readonly table = process.env.DYNAMO_CARTS_TABLE!;

  async getCart(userId: string): Promise<CartItem[]> {
    const res = await ddbDocClient.send(
      new GetCommand({ TableName: this.table, Key: { userId } }),
    );
    return res.Item?.items ?? [];
  }

  async addItem(userId: string, item: CartItem): Promise<any> {
    // 🧩 Convertir a objeto plano para evitar el error de clase
    const plainItem = {
      userId,
      productId: item.productId,
      quantity: item.quantity,
    };

    await ddbDocClient.send(
      new PutCommand({
        TableName: this.table,
        Item: plainItem,
      }),
    );

    return plainItem;
  }

  async removeItem(userId: string, productId: string): Promise<void> {
    const cart = await this.getCart(userId);
    const filtered = cart.filter((i) => i.productId !== productId);
    await ddbDocClient.send(
      new PutCommand({
        TableName: this.table,
        Item: { userId, items: filtered },
      }),
    );
  }

  async clear(userId: string): Promise<void> {
    await ddbDocClient.send(
      new DeleteCommand({
        TableName: this.table,
        Key: { userId },
      }),
    );
  }
}
