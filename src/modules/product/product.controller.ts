import {
  Controller,
  Get,
  Param,
  Query,
  Logger,
  Req,
  Res,
  UseInterceptors,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ProductService, ProductListParams } from './product.service';
import { ProxyService } from '../../core/proxy';
import { Public } from '../../common/decorators';
import { CacheInterceptor } from '../../core/interceptors';

/**
 * Product Controller - Demonstrates mostly pass-through with optional caching
 *
 * Products are generally read-only from the store perspective,
 * so we can add caching for better performance
 */
@Controller('store/products')
@UseInterceptors(CacheInterceptor) // Cache all GET requests in this controller
export class ProductController {
  private readonly logger = new Logger(ProductController.name);

  constructor(
    private readonly productService: ProductService,
    private readonly proxyService: ProxyService,
  ) {}

  /**
   * List products
   * PASS-THROUGH with caching
   */
  @Get()
  @Public()
  async listProducts(@Query() query: ProductListParams) {
    this.logger.debug('Listing products with caching');
    return this.productService.listProducts(query);
  }

  /**
   * Get product by ID
   * PASS-THROUGH with caching
   */
  @Get(':id')
  @Public()
  async getProduct(@Param('id') id: string) {
    const product = await this.productService.getProduct(id);
    return { product };
  }

  /**
   * Search products
   * CUSTOM: May add search analytics, personalization, etc.
   */
  @Get('search')
  @Public()
  async searchProducts(
    @Query('q') query: string,
    @Query('limit') limit?: number,
  ) {
    this.logger.log(`Product search: "${query}"`);

    // You could add custom search logic here:
    // - Track search terms for analytics
    // - Personalize results based on user history
    // - Add spell correction
    // - Filter out-of-stock products

    const products = await this.productService.searchProducts(query, limit);
    return { products };
  }

  /**
   * Get product by handle (slug)
   * CUSTOM: Common frontend use case
   */
  @Get('handle/:handle')
  @Public()
  async getProductByHandle(@Param('handle') handle: string) {
    const product = await this.productService.getProductByHandle(handle);

    if (!product) {
      return { product: null, message: 'Product not found' };
    }

    return { product };
  }

  /**
   * All other product endpoints - forward to Medusa
   */
  @Get('*')
  @Public()
  async proxyOther(@Req() req: Request, @Res() res: Response) {
    await this.proxyService.forwardToMedusa(req, res);
  }
}
