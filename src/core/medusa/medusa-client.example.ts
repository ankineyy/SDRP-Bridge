import { Injectable, Logger } from '@nestjs/common';
import { MedusaClientService } from '../../core/medusa';

/**
 * Example service demonstrating how to use different Medusa API keys
 */
@Injectable()
export class ExampleService {
  private readonly logger = new Logger(ExampleService.name);

  constructor(private readonly medusaClient: MedusaClientService) {}

  /**
   * Example 1: Using Published Key (default)
   * For Store API endpoints - requires published key + optional user token
   */
  async getProductsAsCustomer(userToken?: string) {
    // Default behavior: uses published key
    const response = await this.medusaClient.get('/store/products', {
      authType: 'published', // Optional, this is the default
      userToken, // Optional user token for authenticated requests
    });

    return response.data;
  }

  /**
   * Example 2: Using Secret Key
   * For Admin API endpoints - requires secret key
   */
  async getOrdersAsAdmin() {
    // Use secret key for admin endpoints
    const response = await this.medusaClient.get('/admin/orders', {
      authType: 'secret',
    });

    return response.data;
  }

  /**
   * Example 3: POST with Published Key + User Token
   */
  async addToCart(cartId: string, variantId: string, userToken: string) {
    const response = await this.medusaClient.post(
      `/store/carts/${cartId}/line-items`,
      {
        variant_id: variantId,
        quantity: 1,
      },
      {
        authType: 'published',
        userToken, // User's authentication token
      },
    );

    return response.data;
  }

  /**
   * Example 4: Admin operation with Secret Key
   */
  async createProduct(productData: any) {
    const response = await this.medusaClient.post(
      '/admin/products',
      productData,
      {
        authType: 'secret',
      },
    );

    return response.data;
  }

  /**
   * Example 5: Skip authentication entirely
   */
  async getPublicData() {
    const response = await this.medusaClient.get('/store/regions', {
      skipAuth: true, // No authentication headers
    });

    return response.data;
  }
}
