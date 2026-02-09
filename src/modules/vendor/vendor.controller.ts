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
    BadRequestException,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ProxyService } from '../../core/proxy';
import { SkipGlobalInterceptors } from '../../common/decorators/skip-global-interceptors.decorator';
import { VendorService } from './vendor.service';
import { RequireXApiVendor } from 'src/common';
import { VendorCustomerService } from './customer/customer.service';
import { VendorCampaignService } from './campaign/campaign.service';
import { VendorPromotionService } from './promotion/promotion.service';
import { QueryParams } from 'src/common/interfaces/query.interface';
import { VendorSalesChannelService } from './sales-channel/sales-channel.service';
import { StockLocationService } from './stock-location/stock-location.service';
import { VendorProductCategoryService } from './product-category/product-category.service';
import { VendorProductCollectionService } from './product-collection/product-collection.service';
import { VendorProductTagService } from './product-tag/product-tag.service';
import { VendorProductTypeService } from './product-type/product-type.service';
import { VendorCustomerGroupService } from './customer-group/customer-group.service';
/**
 * Product Controller - Admin API for product management
 *
 * Uses secret key authentication for admin operations
 */

@RequireXApiVendor()
@Controller('custom/admin/vendors')
export class VendorController {
    private readonly logger = new Logger(VendorController.name);

    constructor(
        private readonly proxyService: ProxyService,
        private readonly vendorService: VendorService,
        private readonly vendorCustomerService: VendorCustomerService,
        private readonly vendorPromotionService: VendorPromotionService,
        private readonly vendorCampaignService: VendorCampaignService,
        private readonly vendorSalesChannelService: VendorSalesChannelService,
        private readonly stockLocationService: StockLocationService,
        private readonly vendorProductCategoryService: VendorProductCategoryService,
        private readonly vendorProductCollectionService: VendorProductCollectionService,
        private readonly vendorProductTagService: VendorProductTagService,
        private readonly vendorProductTypeService: VendorProductTypeService,
        private readonly vendorCustomerGroupService: VendorCustomerGroupService,
    ) { }

    @Get("sales-channel")
    async getVendorSaleChannel(@Req() req: Request, @Query() query: QueryParams) {

        const vendor_id = req.headers["x-api-vendor"] as string;

        return await this.vendorSalesChannelService.getVendorSaleChannel(vendor_id, query);

    }

    @Post("sales-channel")
    async createVendorSaleChannel(@Req() req: Request, @Body() body: any) {

        const vendor_id = req.headers["x-api-vendor"] as string;

        return await this.vendorSalesChannelService.createVendorSaleChannel(vendor_id, body);
    }

    @Get("stock-location")
    async getVendorStockLocation(@Req() req: Request, @Query() query: QueryParams) {

        const vendor_id = req.headers["x-api-vendor"] as string;

        return await this.stockLocationService.getVendorStockLocation(vendor_id, query);

    }

    @Post("stock-location")
    async createVendorstockLocation(@Req() req: Request, @Body() body: any) {

        const vendor_id = req.headers["x-api-vendor"] as string;

        return await this.stockLocationService.createVendorStockLocation(vendor_id, body);

    }

    @Get("product-categories")
    async getVendorProductCategories(@Req() req: Request, @Query() query: QueryParams) {

        const vendor_id = req.headers["x-api-vendor"] as string;

        return await this.vendorProductCategoryService.getVendorProductCategories(vendor_id, query);
    }

    @Post("product-categories")
    async createVendorProductCategories(@Req() req: Request, @Body() body: any) {

        const vendor_id = req.headers["x-api-vendor"] as string;

        return await this.vendorProductCategoryService.createVendorProductCategories(vendor_id, body);

    }

    @Get("product-collections")
    async getVendorProductCollections(@Req() req: Request, @Query() query: QueryParams) {

        const vendor_id = req.headers["x-api-vendor"] as string;

        if (!vendor_id) {
            throw new BadRequestException("x-api-vendor Invalid!");
        }

        return await this.vendorProductCollectionService.getVendorProductCollection(vendor_id, query);
    }

    @Get("product-tags")
    async getVendorProductTags(@Req() req: Request, @Query() query: QueryParams) {

        const vendor_id = req.headers["x-api-vendor"] as string;

        if (!vendor_id) {
            throw new BadRequestException("x-api-vendor Invalid!");
        }

        return await this.vendorProductTagService.getVendorProductTag(vendor_id, query);
    }

    @Post("product-tags")
    async createVendorProductTags(@Req() req: Request, @Body() body: any) {

        const vendor_id = req.headers["x-api-vendor"] as string;

        return await this.vendorProductTagService.createVendorProductTag(vendor_id, body);

    }

    @Get("product-types")
    async getVendorProductTypes(@Req() req: Request, @Query() query: QueryParams) {

        const vendor_id = req.headers["x-api-vendor"] as string;

        return await this.vendorProductTypeService.getVendorProductType(vendor_id, query);
    }

    @Post("product-types")
    async createVendorProductTypes(@Req() req: Request, @Body() body: any) {

        const vendor_id = req.headers["x-api-vendor"] as string;

        return await this.vendorProductTypeService.createVendorProductType(vendor_id, body);

    }

    @Get("customer-groups")
    async getVendorCustomerGroups(@Req() req: Request, @Query() query: QueryParams) {

        const vendor_id = req.headers["x-api-vendor"] as string;

        return await this.vendorCustomerGroupService.getVendorCustomerGroup(vendor_id, query);
    }

    @Post("customer-groups")
    async createVendorCustomerGroups(@Req() req: Request, @Body() body: any) {

        const vendor_id = req.headers["x-api-vendor"] as string;

        return await this.vendorCustomerGroupService.createVendorCustomerGroup(vendor_id, body);

    }

    @Get("customers")
    async getVendorCustomers(@Req() req: Request, @Query() query: QueryParams) {

        const vendor_id = req.headers["x-api-vendor"] as string;

        return await this.vendorCustomerService.getVendorCustomers(vendor_id, query);
    }


    @Get("campaigns")
    async getVendorCampaigns(@Req() req: Request, @Query() query: QueryParams) {

        const vendor_id = req.headers["x-api-vendor"] as string;

        return await this.vendorCampaignService.getVendorCampaigns(vendor_id, query);
    }


    @Get("promotions")
    async getVendorPromotions(@Req() req: Request, @Query() query: QueryParams) {

        const vendor_id = req.headers["x-api-vendor"] as string;

        return await this.vendorPromotionService.getVendorPromotions(vendor_id, query);
    }

}
