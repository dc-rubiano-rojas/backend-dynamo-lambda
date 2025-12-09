import { Injectable } from '@nestjs/common';
import * as cartRepositoryPort from '../../domain/ports/cart.repository.port';

@Injectable()
export class RemoveFromCartUseCase {
  constructor(private readonly cartRepo: cartRepositoryPort.CartRepositoryPort) {}
  async execute(userId: string, productId: string) {
    await this.cartRepo.removeItem(userId, productId);
    return this.cartRepo.getCart(userId);
  }
}
