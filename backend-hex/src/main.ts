import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { appLogger } from './infrastructure/adapters/logger/winston.logger';
import { ValidationPipe, Logger, Catch, ExceptionFilter, ArgumentsHost, HttpException } from '@nestjs/common';
import * as dotenv from 'dotenv';

dotenv.config();

@Catch()
class GlobalErrorFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    Logger.error('❌ Unhandled Exception:', exception);
    throw exception instanceof HttpException
      ? exception
      : new HttpException(exception?.message || 'Internal server error', 500);
  }
}

async function bootstrap() {
  // ✅ Pass a Winston logger instance, not config
  const app = await NestFactory.create(AppModule, { logger: appLogger });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(new GlobalErrorFilter());
  app.enableCors();

  const port = process.env.PORT || 4000;
  await app.listen(port);

  appLogger.log('info', `🚀 Server running on http://localhost:${port}`);
}

bootstrap();
