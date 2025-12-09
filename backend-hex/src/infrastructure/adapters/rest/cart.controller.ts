import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Post,
  UnauthorizedException,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import type { LoggerService } from '@nestjs/common';

import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { AddToCartUseCase } from '../../../application/use-cases/add-to-cart.usecase';
import { RemoveFromCartUseCase } from '../../../application/use-cases/remove-from-cart.usecase';
import { GetCartUseCase } from 'src/application/use-cases/get-cart.usecase';
import { AddToCartDto } from '../../../application/dto/add-to-cart.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

function extractUserId(headers: Record<string, any>): string {
  const userId =
    headers['x-user-id'] ||
    headers['X-User-Id'] ||
    headers['X-user-id'] ||
    null;

  if (!userId) {
    throw new UnauthorizedException('Falta el header "x-user-id"');
  }

  if (typeof userId !== 'string' || userId.length < 3) {
    throw new BadRequestException('El userId no es válido');
  }

  return userId.trim();
}

@Controller('cart')
export class CartController {
  constructor(
    private readonly addToCart: AddToCartUseCase,
    private readonly removeFromCart: RemoveFromCartUseCase,
    private readonly getCartUseCase: GetCartUseCase,
    @Inject(WINSTON_MODULE_NEST_PROVIDER) private readonly logger: LoggerService, // 👈 logger inyectado
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get('items')
  @HttpCode(HttpStatus.OK)
  async getCart(@Headers() headers: Record<string, any>) {
    const userId = extractUserId(headers);
    this.logger.log(`🛒 [GET CART] Solicitud para userId=${userId}`);

    const cart = await this.getCartUseCase.execute(userId);
    this.logger.log(`📦 [CART CONTENT] ${JSON.stringify(cart)}`);

    return {
      userId,
      items: cart ?? [],
      totalItems: cart?.length ?? 0,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post('items')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  @HttpCode(HttpStatus.CREATED)
  async add(
    @Headers() headers: Record<string, any>,
    @Body() dto: AddToCartDto,
  ) {
    const userId = extractUserId(headers);

    this.logger.log(
      `🧾 [ADD ITEM] userId=${userId}, productId=${dto.productId}, qty=${dto.quantity}`,
    );

    const result = await this.addToCart.execute(userId, dto.productId, dto.quantity);
    this.logger.log(`✅ [ADD SUCCESS] userId=${userId}, productId=${dto.productId}`);

    return {
      message: 'Producto agregado al carrito',
      result,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Delete('items/:productId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Headers() headers: Record<string, any>,
    @Param('productId') productId: string,
  ) {
    const userId = extractUserId(headers);
    this.logger.warn(`🗑️ [REMOVE ITEM] userId=${userId}, productId=${productId}`);

    await this.removeFromCart.execute(userId, productId);
    this.logger.log(`✅ [REMOVE SUCCESS] ${productId} eliminado`);
  }
}
