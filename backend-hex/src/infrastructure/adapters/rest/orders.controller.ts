import { Body, Controller, Get, Headers, Post, UseGuards } from '@nestjs/common';
import { CheckoutUseCase } from '../../../application/use-cases/checkout.usecase';
import { CheckoutDto } from '../../../application/dto/checkout.dto';
import { ListOrdersUseCase } from '../../../application/use-cases/list-orders.usecase';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

function getUserId(headers: Record<string, any>) {
  return headers['x-user-id'] || headers['X-User-Id'] || headers['X-user-id'];
}

@Controller()
export class OrdersController {
  constructor(
    private readonly checkoutUc: CheckoutUseCase,
    private readonly listOrdersUc: ListOrdersUseCase,
  ) {}

  // 🧾 Endpoint de Checkout
  @UseGuards(JwtAuthGuard)
  @Post('checkout')
  async checkout(
    @Headers() headers: Record<string, any>,
    @Body() dto: CheckoutDto,
  ) {
    const userId = getUserId(headers) || ''; // fallback temporal
    return this.checkoutUc.execute(userId, dto);
  }

  // 📦 Listado de órdenes por usuario
  @UseGuards(JwtAuthGuard)
  @Get('orders')
  async list(@Headers() headers: Record<string, any>) {
    const userId = getUserId(headers) || 'user-1';
    return this.listOrdersUc.execute(userId);
  }
}
