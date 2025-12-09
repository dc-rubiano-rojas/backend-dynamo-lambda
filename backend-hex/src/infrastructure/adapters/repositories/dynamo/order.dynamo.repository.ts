import { Injectable } from '@nestjs/common';
import { OrderRepositoryPort } from '../../../../domain/ports/order.repository.port';
import { Order, OrderLine } from '../../../../domain/entities/order.entity';
import { ddbDocClient } from './dynamo.client';
import { PutCommand, QueryCommand, ScanCommand } from '@aws-sdk/lib-dynamodb';

@Injectable()
export class DynamoOrderRepository implements OrderRepositoryPort {
  private readonly table = process.env.DYNAMO_ORDERS_TABLE!;

  async save(order: Order): Promise<void> {
    // 🧾 Convertir instancias de clase a objetos planos antes de guardar
    const plainOrder = {
      id: order.id,
      userId: order.userId,
      createdAt: order.createdAt.toISOString(),
      total: order.total,
      lines: order.lines.map((line: OrderLine) => ({
        productId: line.productId,
        name: line.name,
        unitPrice: line.unitPrice,
        quantity: line.quantity,
        subtotal: line.subtotal,
      })),
    };

    await ddbDocClient.send(
      new PutCommand({
        TableName: this.table,
        Item: plainOrder,
      }),
    );

    console.log(`✅ Orden guardada correctamente en ${this.table}`);
  }

  async listByUser(userId: string): Promise<Order[]> {
    const result = await ddbDocClient.send(
      new QueryCommand({
        TableName: this.table,
        IndexName: 'userId-index', // opcional si defines un GSI
        KeyConditionExpression: 'userId = :u',
        ExpressionAttributeValues: { ':u': userId },
      }),
    );

    let items = result.Items;

    // Si no existe índice GSI, usamos scan (menos eficiente, solo local)
    if (!items?.length) {
      const scan = await ddbDocClient.send(
        new ScanCommand({ TableName: this.table }),
      );
      items = (scan.Items ?? []).filter((o) => o.userId === userId);
    }

    // 🔧 Mapear manualmente a instancias de Order
    const orders: Order[] = (items ?? []).map((item: Record<string, any>) => {
      return new Order(
        item.id,
        item.userId,
        new Date(item.createdAt),
        (item.lines as OrderLine[]) ?? [],
        Number(item.total) ?? 0,
      );
    });

    // 🔄 Ordenar por fecha descendente
    return orders.sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
    );
  }
}
