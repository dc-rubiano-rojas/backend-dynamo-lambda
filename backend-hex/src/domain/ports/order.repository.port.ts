import { Order } from '../entities/order.entity';

export interface OrderRepositoryPort {
  save(order: Order): Promise<void>;
  listByUser(userId: string): Promise<Order[]>;
}
