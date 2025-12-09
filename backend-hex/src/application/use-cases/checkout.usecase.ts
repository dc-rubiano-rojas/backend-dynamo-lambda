import { Injectable, BadRequestException } from '@nestjs/common';
import * as cartRepositoryPort from '../../domain/ports/cart.repository.port';
import * as productRepositoryPort from '../../domain/ports/product.repository.port';
import * as orderRepositoryPort from '../../domain/ports/order.repository.port';
import * as mailerPort from '../../domain/ports/mailer.port';
import { Order, OrderLine } from '../../domain/entities/order.entity';
import { randomUUID } from 'crypto';
import { CheckoutDto } from '../dto/checkout.dto';

@Injectable()
export class CheckoutUseCase {
  constructor(
    private readonly cartRepo: cartRepositoryPort.CartRepositoryPort,
    private readonly productRepo: productRepositoryPort.ProductRepositoryPort,
    private readonly orderRepo: orderRepositoryPort.OrderRepositoryPort,
    private readonly mailer: mailerPort.MailerPort,
  ) {
    console.log('🧩 CheckoutUseCase initialized with:', {
      hasCartRepo: !!cartRepo,
      hasProductRepo: !!productRepo,
      hasOrderRepo: !!orderRepo,
      hasMailer: !!mailer,
    });
  }

  /**
   * 🧾 Ejecuta el proceso de checkout.
   * Si el carrito está vacío, usa los items del DTO (enviado desde el frontend).
   */
  async execute(userId: string, dto: CheckoutDto) {
    let cart = await this.cartRepo.getCart(userId);

    // ⚠️ Si no hay carrito en Dynamo, usar los items del frontend
    if (!cart || cart.length === 0) {
      if (!dto.items || dto.items.length === 0) {
        throw new BadRequestException('El carrito está vacío');
      }

      console.warn('⚠️ Carrito vacío en DB, usando items del DTO');
      cart = dto.items.map((i) => ({
        productId: i.id,
        quantity: i.quantity,
      }));
    }

    // 🔍 Validar productos y calcular total
    const lines: OrderLine[] = [];
    let total = 0;

    for (const item of cart) {
      const product = await this.productRepo.findById(item.productId);
      if (!product)
        throw new BadRequestException(`Producto ${item.productId} no existe`);

      if (product.stock < item.quantity)
        throw new BadRequestException(
          `Sin stock suficiente para ${product.name}`,
        );

      const subtotal = product.price * item.quantity;
      total += subtotal;
      lines.push(
        new OrderLine(
          product.id,
          product.name,
          product.price,
          item.quantity,
          subtotal,
        ),
      );
    }

    // 🔄 Actualizar stock
    for (const item of cart) {
      await this.productRepo.decrementStock(item.productId, item.quantity);
    }

    // 🧾 Crear y guardar la orden
    const order = new Order(randomUUID(), userId, new Date(), lines, total);
    await this.orderRepo.save(order);

    // 🧹 Limpiar carrito en Dynamo
    try {
      await this.cartRepo.clear(userId);
    } catch (e) {
      console.warn('⚠️ No se pudo limpiar el carrito (puede ser local)');
    }

    // 📧 Enviar correo
    await this.mailer.send(
      dto.email,
      'Confirmación de compra',
      this.buildEmail(order),
    );

    return {
      message: '✅ Compra realizada con éxito',
      order,
    };
  }

  private buildEmail(order: Order) {
    const lines = order.lines
      .map(
        (l) =>
          `<li>${l.name} x${l.quantity} — $${l.unitPrice.toFixed(
            2,
          )} (subtotal $${l.subtotal.toFixed(2)})</li>`,
      )
      .join('');

    return `
      <h2>¡Gracias por tu compra!</h2>
      <p>Orden: <b>${order.id}</b> — ${order.createdAt.toISOString()}</p>
      <ul>${lines}</ul>
      <p><b>Total: $${order.total.toFixed(2)}</b></p>
    `;
  }
}
