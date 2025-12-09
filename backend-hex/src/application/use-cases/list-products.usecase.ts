import { Injectable } from '@nestjs/common';
import * as productRepositoryPort from '../../domain/ports/product.repository.port';
import { Category } from '../../domain/entities/product.entity';

@Injectable()
export class ListProductsUseCase {
  constructor(private readonly products: productRepositoryPort.ProductRepositoryPort) {}

  execute(params: { page: number; limit: number; category?: Category }) {
    return this.products.findAll(params);
  }
}
