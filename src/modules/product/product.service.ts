import { Injectable, Logger } from '@nestjs/common';
import { MedusaClientService } from '../../core/medusa';
import { MedusaProduct, MedusaPaginatedResponse } from '../../common/interfaces';

export interface ProductListParams {
  limit?: number;
  offset?: number;
  q?: string;
  category_id?: string[];
  collection_id?: string[];
  tags?: string[];
  type_id?: string[];
  sales_channel_id?: string;
}

@Injectable()
export class ProductService {
  private readonly logger = new Logger(ProductService.name);

  constructor(private readonly medusaClient: MedusaClientService) {}

  /**
   * List products with filtering
   */
  async listProducts(params?: ProductListParams): Promise<{
    products: MedusaProduct[];
    count: number;
    offset: number;
    limit: number;
  }> {
    const queryParams = new URLSearchParams();

    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.offset) queryParams.append('offset', params.offset.toString());
    if (params?.q) queryParams.append('q', params.q);
    if (params?.sales_channel_id) {
      queryParams.append('sales_channel_id', params.sales_channel_id);
    }

    // Handle array params
    params?.category_id?.forEach((id) => queryParams.append('category_id[]', id));
    params?.collection_id?.forEach((id) => queryParams.append('collection_id[]', id));
    params?.tags?.forEach((tag) => queryParams.append('tags[]', tag));

    const queryString = queryParams.toString();
    const path = queryString ? `/store/products?${queryString}` : '/store/products';

    const response = await this.medusaClient.get<{
      products: MedusaProduct[];
      count: number;
      offset: number;
      limit: number;
    }>(path);

    return response.data;
  }

  /**
   * Get product by ID
   */
  async getProduct(productId: string): Promise<MedusaProduct> {
    const response = await this.medusaClient.get<{ product: MedusaProduct }>(
      `/store/products/${productId}`,
    );
    return response.data.product;
  }

  /**
   * Get product by handle
   */
  async getProductByHandle(handle: string): Promise<MedusaProduct | null> {
    const response = await this.medusaClient.get<{ products: MedusaProduct[] }>(
      `/store/products?handle=${handle}&limit=1`,
    );

    return response.data.products[0] || null;
  }

  /**
   * Search products
   */
  async searchProducts(query: string, limit = 10): Promise<MedusaProduct[]> {
    const response = await this.medusaClient.get<{ products: MedusaProduct[] }>(
      `/store/products?q=${encodeURIComponent(query)}&limit=${limit}`,
    );
    return response.data.products;
  }
}
