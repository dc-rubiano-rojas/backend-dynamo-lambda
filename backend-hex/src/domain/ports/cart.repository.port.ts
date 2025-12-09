import { CartItem } from '../entities/cart-item.entity';
export interface CartRepositoryPort {
  getCart(userId: string): Promise<CartItem[]>;
  addItem(userId: string, item: CartItem): Promise<void>;
  removeItem(userId: string, productId: string): Promise<void>;
  clear(userId: string): Promise<void>;
}
