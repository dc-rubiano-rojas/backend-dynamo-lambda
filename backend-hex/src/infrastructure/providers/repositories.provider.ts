import { Provider } from '@nestjs/common';

// ✅ Use cases
import { ListProductsUseCase } from '../../application/use-cases/list-products.usecase';
import { AddToCartUseCase } from '../../application/use-cases/add-to-cart.usecase';
import { RemoveFromCartUseCase } from '../../application/use-cases/remove-from-cart.usecase';
import { CheckoutUseCase } from '../../application/use-cases/checkout.usecase';
import { ListOrdersUseCase } from '../../application/use-cases/list-orders.usecase';
import { GetCartUseCase } from '../../application/use-cases/get-cart.usecase'; // 👈 nuevo import

// ✅ DynamoDB adapters
import { DynamoProductRepository } from '../adapters/repositories/dynamo/product.dynamo.repository';
import { DynamoCartRepository } from '../adapters/repositories/dynamo/cart.dynamo.repository';
import { DynamoOrderRepository } from '../adapters/repositories/dynamo/order.dynamo.repository';
import { DynamoUserRepository } from '../adapters/repositories/dynamo/user.dynamo.repository';
import { ConsoleMailerAdapter } from '../adapters/mailer/console.mailer.adapter';

export const repositoriesProvider: Provider[] = [
  // 🔹 Repositorios DynamoDB
  { provide: 'ProductRepositoryPort', useClass: DynamoProductRepository },
  { provide: 'CartRepositoryPort', useClass: DynamoCartRepository },
  { provide: 'OrderRepositoryPort', useClass: DynamoOrderRepository },
  { provide: 'UserRepositoryPort', useClass: DynamoUserRepository },
  {
    provide: 'MailerPort',
    useClass: ConsoleMailerAdapter, 
  },

  // 🔹 Casos de uso (Use Cases)
  {
    provide: ListProductsUseCase,
    useFactory: (productRepo: any) => new ListProductsUseCase(productRepo),
    inject: ['ProductRepositoryPort'],
  },
  {
    provide: AddToCartUseCase,
    useFactory: (cartRepo: any, productRepo: any) =>
      new AddToCartUseCase(cartRepo, productRepo),
    inject: ['CartRepositoryPort', 'ProductRepositoryPort'],
  },
  {
    provide: RemoveFromCartUseCase,
    useFactory: (cartRepo: any) => new RemoveFromCartUseCase(cartRepo),
    inject: ['CartRepositoryPort'],
  },
  {
    provide: GetCartUseCase, // 👈 nuevo provider
    useFactory: (cartRepo: any) => new GetCartUseCase(cartRepo),
    inject: ['CartRepositoryPort'],
  },
  {
    provide: CheckoutUseCase,
    useFactory: (
      cartRepo: any,
      productRepo: any,
      orderRepo: any,
      mailer: any,
    ) => new CheckoutUseCase(cartRepo, productRepo, orderRepo, mailer),
    inject: [
      'CartRepositoryPort',
      'ProductRepositoryPort',
      'OrderRepositoryPort',
      'MailerPort',
    ],
  },
  {
    provide: ListOrdersUseCase,
    useFactory: (orderRepo: any) => new ListOrdersUseCase(orderRepo),
    inject: ['OrderRepositoryPort'],
  },
];
