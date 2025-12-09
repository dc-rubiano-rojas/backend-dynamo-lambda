import { Injectable } from '@nestjs/common';
import { CartRepositoryPort } from '../../../../domain/ports/cart.repository.port';
import { CartItem } from '../../../../domain/entities/cart-item.entity';

@Injectable()
export class InMemoryCartRepository implements CartRepositoryPort {
  private carts = new Map<string, CartItem[]>(); // userId -> items

  async getCart(userId: string): Promise<CartItem[]> {
    return this.carts.get(userId) ?? [];
  }

  async addItem(userId: string, item: CartItem): Promise<void> {
    const items = await this.getCart(userId);
    const existing = items.find((i) => i.productId === item.productId);
    if (existing) existing.quantity += item.quantity;
    else items.push(item);
    this.carts.set(userId, items);
  }
  async removeItem(userId: string, productId: string): Promise<void> {
    const items = await this.getCart(userId);
    const filtered = items.filter((i) => i.productId !== productId);
    this.carts.set(userId, filtered);
  }

  async clear(userId: string): Promise<void> {
    this.carts.set(userId, []);
  }
}
