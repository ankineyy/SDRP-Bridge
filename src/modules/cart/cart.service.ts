import { Injectable, Logger } from '@nestjs/common';
import { MedusaClientService } from '../../core/medusa';
import { MedusaCart } from '../../common/interfaces';
import { AddLineItemDto, UpdateCartDto } from './dto';

@Injectable()
export class CartService {
  private readonly logger = new Logger(CartService.name);

  constructor(private readonly medusaClient: MedusaClientService) {}

  /**
   * Create a new cart
   */
  async createCart(regionId?: string, salesChannelId?: string): Promise<MedusaCart> {
    const data: Record<string, any> = {};

    if (regionId) {
      data.region_id = regionId;
    }
    if (salesChannelId) {
      data.sales_channel_id = salesChannelId;
    }

    const response = await this.medusaClient.post<{ cart: MedusaCart }>(
      '/store/carts',
      data,
    );

    this.logger.log(`Created cart: ${response.data.cart.id}`);
    return response.data.cart;
  }

  /**
   * Get cart by ID
   */
  async getCart(cartId: string): Promise<MedusaCart> {
    const response = await this.medusaClient.get<{ cart: MedusaCart }>(
      `/store/carts/${cartId}`,
    );
    return response.data.cart;
  }

  /**
   * Update cart
   */
  async updateCart(cartId: string, dto: UpdateCartDto): Promise<MedusaCart> {
    const response = await this.medusaClient.post<{ cart: MedusaCart }>(
      `/store/carts/${cartId}`,
      dto,
    );

    this.logger.log(`Updated cart: ${cartId}`);
    return response.data.cart;
  }

  /**
   * Add line item to cart with custom logic
   * Example: Apply VIP discount, validate stock, etc.
   */
  async addLineItem(
    cartId: string,
    dto: AddLineItemDto,
    customerId?: string,
  ): Promise<MedusaCart> {
    // CUSTOM LOGIC EXAMPLE:
    // You can add your business logic here before forwarding to Medusa

    // Example 1: Modify quantity based on business rules
    let modifiedDto = { ...dto };

    // Example 2: Add custom metadata
    modifiedDto.metadata = {
      ...modifiedDto.metadata,
      added_via: 'bridge',
      added_at: new Date().toISOString(),
    };

    // Example 3: Log for analytics
    this.logger.log(
      `Adding item to cart ${cartId}: variant=${dto.variant_id}, qty=${dto.quantity}`,
    );

    // Forward to Medusa
    const response = await this.medusaClient.post<{ cart: MedusaCart }>(
      `/store/carts/${cartId}/line-items`,
      modifiedDto,
    );

    return response.data.cart;
  }

  /**
   * Remove line item from cart
   */
  async removeLineItem(cartId: string, lineItemId: string): Promise<MedusaCart> {
    const response = await this.medusaClient.delete<{ cart: MedusaCart }>(
      `/store/carts/${cartId}/line-items/${lineItemId}`,
    );

    this.logger.log(`Removed line item ${lineItemId} from cart ${cartId}`);
    return response.data.cart;
  }

  /**
   * Update line item quantity
   */
  async updateLineItem(
    cartId: string,
    lineItemId: string,
    quantity: number,
  ): Promise<MedusaCart> {
    const response = await this.medusaClient.post<{ cart: MedusaCart }>(
      `/store/carts/${cartId}/line-items/${lineItemId}`,
      { quantity },
    );

    this.logger.log(
      `Updated line item ${lineItemId} quantity to ${quantity} in cart ${cartId}`,
    );
    return response.data.cart;
  }

  /**
   * Complete cart (create order)
   */
  async completeCart(cartId: string): Promise<any> {
    const response = await this.medusaClient.post(
      `/store/carts/${cartId}/complete`,
    );

    this.logger.log(`Completed cart: ${cartId}`);
    return response.data;
  }

  /**
   * CUSTOM METHOD: Apply custom discount
   * This is an example of Bridge-only logic not in Medusa
   */
  async applyCustomDiscount(
    cartId: string,
    discountCode: string,
  ): Promise<MedusaCart> {
    // Example custom validation
    const validDiscounts = ['VIP10', 'BRIDGE20', 'SPECIAL'];

    if (!validDiscounts.includes(discountCode.toUpperCase())) {
      throw new Error(`Invalid discount code: ${discountCode}`);
    }

    // Forward to Medusa's discount endpoint
    const response = await this.medusaClient.post<{ cart: MedusaCart }>(
      `/store/carts/${cartId}/discounts`,
      { code: discountCode },
    );

    this.logger.log(`Applied discount ${discountCode} to cart ${cartId}`);
    return response.data.cart;
  }
}
