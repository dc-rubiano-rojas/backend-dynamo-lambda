import { Injectable } from '@nestjs/common';
import { ProductRepositoryPort } from '../../../../domain/ports/product.repository.port';
import { Product, Category } from '../../../../domain/entities/product.entity';
import { randomUUID } from 'crypto';

@Injectable()
export class InMemoryProductRepository implements ProductRepositoryPort {
  private items: Product[] = [];

  constructor() {
    const seed = [
      {
        name: 'Balón Pro',
        category: 'FUTBOL',
        price: 35.9,
        stock: 50,
        imageUrl: this.img('futbol/ball1.jpg'),
      },
      {
        name: 'Zapatillas Runner',
        category: 'RUNNING',
        price: 89.0,
        stock: 15,
        imageUrl: this.img('running/shoes1.jpg'),
      },
      {
        name: 'Guantes Gym',
        category: 'GYM',
        price: 14.5,
        stock: 120,
        imageUrl: this.img('gym/gloves1.jpg'),
      },
      {
        name: 'Camiseta Basket',
        category: 'BASKET',
        price: 49.9,
        stock: 25,
        imageUrl: this.img('basket/shirt1.jpg'),
      },
      {
        name: 'Short Futbol',
        category: 'FUTBOL',
        price: 24.0,
        stock: 70,
        imageUrl: this.img('futbol/short1.jpg'),
      },
    ] as Array<{
      name: string;
      category: Category;
      price: number;
      stock: number;
      imageUrl: string;
    }>;

    this.items = seed.map(
      (s) =>
        new Product(
          randomUUID(),
          s.name,
          s.category,
          s.price,
          s.stock,
          s.imageUrl,
        ),
    );
  }
  private img(path: string) {
    // Simulación: CDN público (podrías usar MinIO adapter)
    return `https://picsum.photos/seed/${encodeURIComponent(path)}/600/400`;
  }

  async findAll(params: { page: number; limit: number; category?: Category }) {
    const { page, limit, category } = params;
    const filtered = category
      ? this.items.filter((i) => i.category === category)
      : this.items;
    const total = filtered.length;
    const start = (page - 1) * limit;
    const data = filtered.slice(start, start + limit);
    return { data, total };
  }

  async findById(id: string) {
    return this.items.find((i) => i.id === id) ?? null;
  }

  async decrementStock(productId: string, qty: number) {
    const p = await this.findById(productId);
    if (!p) throw new Error('Producto no encontrado');
    if (p.stock < qty) throw new Error('Stock insuficiente');
    p.stock -= qty;
  }
}
