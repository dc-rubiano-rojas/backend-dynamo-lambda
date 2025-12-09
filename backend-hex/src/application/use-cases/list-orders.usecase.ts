import { Injectable } from '@nestjs/common';
import * as orderRepositoryPort from '../../domain/ports/order.repository.port';

@Injectable()
export class ListOrdersUseCase {
  constructor(private readonly orderRepo: orderRepositoryPort.OrderRepositoryPort) {}
  execute(userId: string) {
    return this.orderRepo.listByUser(userId);
  }
}
