import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  Logger,
  Req,
  Res,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { CartService } from './cart.service';
import { AddLineItemDto, UpdateCartDto } from './dto';
import { ProxyService } from '../../core/proxy';
import { Public, SkipGlobalInterceptors } from '../../common/decorators';

/**
 * Cart Controller - Demonstrates custom handling with selective pass-through
 *
 * Some endpoints have custom logic (add line item, apply discount)
 * while others pass through directly to Medusa
 */
@Controller('custom/admin/carts')
@SkipGlobalInterceptors()
export class CartController {
  private readonly logger = new Logger(CartController.name);

  constructor(
    private readonly cartService: CartService,
    private readonly proxyService: ProxyService,
  ) {}

  /**
   * Create a new cart
   * CUSTOM: May add default region, sales channel, etc.
   */
  @Post()
  @Public()
  async createCart(
    @Body() body: { region_id?: string; sales_channel_id?: string },
  ) {
    this.logger.log('Creating new cart with custom defaults');

    // You can add custom logic here, e.g., set default region based on geo-IP
    const cart = await this.cartService.createCart(
      body.region_id,
      body.sales_channel_id,
    );

    return { cart };
  }

  /**
   * Get cart by ID
   * PASS-THROUGH: No custom logic needed
   */
  @Get(':id')
  @SkipGlobalInterceptors() // Bỏ qua định dạng return Global Interceptor
  @Public()
  async getCart(@Param('id') id: string) {
    const cart = await this.cartService.getCart(id);
    return { cart };
  }

  /**
   * Update cart
   * PASS-THROUGH with validation
   */
  @Post(':id')
  @Public()
  async updateCart(@Param('id') id: string, @Body() dto: UpdateCartDto) {
    const cart = await this.cartService.updateCart(id, dto);
    return { cart };
  }

  /**
   * Add line item to cart
   * CUSTOM: Add metadata, validate stock, apply rules
   */
  @Post(':id/line-items')
  @Public()
  async addLineItem(
    @Param('id') cartId: string,
    @Body() dto: AddLineItemDto,
  ) {
    this.logger.log(`Adding line item to cart ${cartId}`);

    // Extract customer ID if authenticated (added by AuthGuard)
    // const customerId = (req as any).customerId;

    const cart = await this.cartService.addLineItem(cartId, dto);
    return { cart };
  }

  /**
   * Update line item quantity
   * PASS-THROUGH
   */
  @Post(':id/line-items/:lineItemId')
  @Public()
  async updateLineItem(
    @Param('id') cartId: string,
    @Param('lineItemId') lineItemId: string,
    @Body() body: { quantity: number },
  ) {
    const cart = await this.cartService.updateLineItem(
      cartId,
      lineItemId,
      body.quantity,
    );
    return { cart };
  }

  /**
   * Remove line item from cart
   * PASS-THROUGH
   */
  @Delete(':id/line-items/:lineItemId')
  @Public()
  async removeLineItem(
    @Param('id') cartId: string,
    @Param('lineItemId') lineItemId: string,
  ) {
    const cart = await this.cartService.removeLineItem(cartId, lineItemId);
    return { cart };
  }

  /**
   * Apply discount code
   * CUSTOM: Validate custom discount codes before forwarding
   */
  @Post(':id/discounts')
  @Public()
  async applyDiscount(
    @Param('id') cartId: string,
    @Body() body: { code: string },
  ) {
    const cart = await this.cartService.applyCustomDiscount(cartId, body.code);
    return { cart };
  }

  /**
   * Complete cart (checkout)
   * PASS-THROUGH but with logging
   */
  @Post(':id/complete')
  @Public()
  async completeCart(@Param('id') cartId: string) {
    this.logger.log(`Completing cart ${cartId}`);
    const result = await this.cartService.completeCart(cartId);
    return result;
  }

  /**
   * Any other cart endpoints - forward to Medusa
   * This catches subroutes like /carts/:id/payment-sessions, /carts/:id/shipping-methods
   */
  @Post(':id/*')
  @Public()
  async proxyOtherCartEndpoints(@Req() req: Request, @Res() res: Response) {
    this.logger.debug(`Proxying cart request: ${req.method} ${req.path}`);
    await this.proxyService.forwardToMedusa(req, res);
  }
}
