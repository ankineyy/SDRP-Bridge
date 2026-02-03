import {
  Controller,
  Get,
  Param,
  Query,
  Logger,
  Req,
  Res,
  Post,
  Body,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ProductService, ProductListParams } from './product.service';
import { ProxyService } from '../../core/proxy';
import { SkipGlobalInterceptors } from '../../common/decorators/skip-global-interceptors.decorator';
import { VariantAvailabilityDto } from './dto/product.dto';
/**
 * Product Controller - Admin API for product management
 *
 * Uses secret key authentication for admin operations
 */
@Controller('custom/admin/products')
export class ProductController {
  private readonly logger = new Logger(ProductController.name);

  constructor(
    private readonly productService: ProductService,
    private readonly proxyService: ProxyService,
  ) { }

  /**
   * List products
   * PASS-THROUGH with caching
   */
  @Get()
  // @SkipGlobalInterceptors()
  async listProducts(@Query() query: ProductListParams) {
    this.logger.debug('Listing products with caching');
    return this.productService.listProducts(query);
  }

  /**
   * Get product by ID
   * PASS-THROUGH with caching
   */
  @Get(':id')
  async getProduct(@Param('id') id: string) {
    const product = await this.productService.getProduct(id);
    return { product };
  }

  /**
   * Search products
   * CUSTOM: May add search analytics, personalization, etc.
   */
  @Get('search')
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
  async getProductByHandle(@Param('handle') handle: string) {
    const product = await this.productService.getProductByHandle(handle);

    if (!product) {
      return { product: null, message: 'Product not found' };
    }

    return { product };
  }

  @Post()
  async createNewProduct(@Body() body: any) {

    return await this.productService.getVariantAvailability(body.variant_id, body.sales_channel_id);

  }

  @Post('variant/quantity')
  async getProductVariantAvailability(@Body() body: VariantAvailabilityDto) {

    return await this.productService.getVariantAvailability(body.variant_id, body.sales_channel_id);

  }

  /**
   * All other product endpoints - forward to Medusa
   */
  @Get('*')
  async proxyOther(@Req() req: Request, @Res() res: Response) {
    await this.proxyService.forwardToMedusa(req, res);
  }
}
