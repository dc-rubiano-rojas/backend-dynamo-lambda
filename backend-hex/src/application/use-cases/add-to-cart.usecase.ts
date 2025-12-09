import { Injectable, NotFoundException } from '@nestjs/common';
import * as cartRepositoryPort from '../../domain/ports/cart.repository.port';
import * as productRepositoryPort from '../../domain/ports/product.repository.port';
import { CartItem } from '../../domain/entities/cart-item.entity';

@Injectable()
export class AddToCartUseCase {
  constructor(
    private readonly cartRepo: cartRepositoryPort.CartRepositoryPort,
    private readonly productRepo: productRepositoryPort.ProductRepositoryPort,
  ) {}

  async execute(userId: string, productId: string, quantity: number) {
    const product = await this.productRepo.findById(productId);
    if (!product) throw new NotFoundException('Producto no encontrado');
    await this.cartRepo.addItem(userId, new CartItem(productId, quantity));
    return this.cartRepo.getCart(userId);
  }
}
