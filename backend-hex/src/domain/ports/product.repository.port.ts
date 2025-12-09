import { Product, Category } from '../entities/product.entity';
export interface ProductRepositoryPort {
  findAll(params: {
    page: number;
    limit: number;
    category?: Category;
  }): Promise<{ data: Product[]; total: number }>;
  findById(id: string): Promise<Product | null>;
  decrementStock(productId: string, qty: number): Promise<void>;
}
