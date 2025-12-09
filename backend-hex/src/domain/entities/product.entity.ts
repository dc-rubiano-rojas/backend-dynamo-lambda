export type Category = 'FUTBOL' | 'BASKET' | 'RUNNING' | 'GYM';

export class Product {
  constructor(
    public readonly id: string,
    public name: string,
    public category: Category,
    public price: number,
    public stock: number,
    public imageUrl: string,
  ) {}
}
