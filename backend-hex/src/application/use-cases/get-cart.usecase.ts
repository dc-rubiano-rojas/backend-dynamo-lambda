import { Injectable } from '@nestjs/common';
import type { CartRepositoryPort } from '../../domain/ports/cart.repository.port';

@Injectable()
export class GetCartUseCase {
  constructor(private readonly cartRepo: CartRepositoryPort) {}

  async execute(userId: string) {
    if (!userId) {
      throw new Error('Missing userId');
    }

    const cart = await this.cartRepo.getCart(userId);
    return cart ?? [];
  }
}
