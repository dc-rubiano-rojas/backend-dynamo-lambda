import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { repositoriesProvider } from './infrastructure/providers/repositories.provider';
import { ProductsController } from './infrastructure/adapters/rest/products.controller';
import { CartController } from './infrastructure/adapters/rest/cart.controller';
import { OrdersController } from './infrastructure/adapters/rest/orders.controller';
import { ConsoleMailerAdapter } from './infrastructure/adapters/mailer/console.mailer.adapter';
import envConfig from 'env.config';
import { WinstonModule } from 'nest-winston';
import { appLogger, winstonConfig } from './infrastructure/adapters/logger/winston.logger';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env', // 👈 lee el archivo de variables
      load: [envConfig],
    }),
    WinstonModule.forRoot(winstonConfig), 
  ],
  controllers: [ProductsController, CartController, OrdersController],
  providers: [
    ...repositoriesProvider,
    {
      provide: 'MailerPort',
      useClass: ConsoleMailerAdapter,
    },
  ],
})
export class AppModule {}
