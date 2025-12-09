export class OrderLine {
  constructor(
    public productId: string,
    public name: string,
    public unitPrice: number,
    public quantity: number,
    public subtotal: number,
  ) {}
}

export class Order {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly createdAt: Date,
    public lines: OrderLine[],
    public total: number,
  ) {}
}
