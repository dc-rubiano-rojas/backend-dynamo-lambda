import { Injectable } from '@nestjs/common';
import { OrderRepositoryPort } from '../../../../domain/ports/order.repository.port';
import { Order } from '../../../../domain/entities/order.entity';

@Injectable()
export class InMemoryOrderRepository implements OrderRepositoryPort {
  private orders: Order[] = [];
  async save(order: Order): Promise<void> {
    this.orders.push(order);
  }
  async listByUser(userId: string): Promise<Order[]> {
    return this.orders
      .filter((o) => o.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
}
