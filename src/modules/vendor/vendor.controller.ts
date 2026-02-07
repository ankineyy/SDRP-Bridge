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
import { VendorListParams, VendorService } from './vendor.service';
/**
 * Product Controller - Admin API for product management
 *
 * Uses secret key authentication for admin operations
 */

@Controller('custom/admin/vendors')
export class VendorController {
    private readonly logger = new Logger(VendorController.name);

    constructor(
        private readonly proxyService: ProxyService,
        private readonly vendorService: VendorService
    ) { }


    @Get("sales-channel")
    async getVendorSaleChannel(@Req() req: Request, @Query() query: VendorListParams) {

        const vendor_id = req.headers["x-api-vendor"] as string;

        if (!vendor_id) {
            throw new BadRequestException("x-api-vendor Invalid!");
        }

        return await this.vendorService.getVendorSaleChannel(vendor_id, query);

    }

    @Post("sales-channel")
    async createVendorSaleChannel(@Req() req: Request, @Body() body: any) {

        const vendor_id = req.headers["x-api-vendor"] as string;

        if (!vendor_id) {
            throw new BadRequestException("x-api-vendor Invalid!");
        }

        return await this.vendorService.createVendorSaleChannel(vendor_id, body);
    }

    @Get("stock-location")
    async getVendorStockLocation(@Req() req: Request, @Query() query: VendorListParams) {

        const vendor_id = req.headers["x-api-vendor"] as string;

        if (!vendor_id) {
            throw new BadRequestException("x-api-vendor Invalid!");
        }

        return await this.vendorService.getVendorStockLocation(vendor_id, query);

    }

    @Post("stock-location")
    async createVendorstockLocation(@Req() req: Request, @Body() body: any) {

        const vendor_id = req.headers["x-api-vendor"] as string;

        if (!vendor_id) {
            throw new BadRequestException("x-api-vendor Invalid!");
        }

        return await this.vendorService.createVendorStockLocation(vendor_id, body);

    }

    @Get("product-categories")
    async getVendorProductCategories(@Req() req: Request, @Query() query: VendorListParams) {

        const vendor_id = req.headers["x-api-vendor"] as string;

        if (!vendor_id) {
            throw new BadRequestException("x-api-vendor Invalid!");
        }

        return await this.vendorService.getVendorProductCategories(vendor_id, query);
    }

    @Post("product-categories")
    async createVendorProductCategories(@Req() req: Request, @Body() body: any) {

        const vendor_id = req.headers["x-api-vendor"] as string;

        if (!vendor_id) {
            throw new BadRequestException("x-api-vendor Invalid!");
        }

        return await this.vendorService.createVendorProductCategories(vendor_id, body);

    }

    @Get("product-collections")
    async getVendorProductCollections(@Req() req: Request, @Query() query: VendorListParams) {

        const vendor_id = req.headers["x-api-vendor"] as string;

        if (!vendor_id) {
            throw new BadRequestException("x-api-vendor Invalid!");
        }

        return await this.vendorService.getVendorProductCollection(vendor_id, query);
    }

    @Get("product-tags")
    async getVendorProductTags(@Req() req: Request, @Query() query: VendorListParams) {

        const vendor_id = req.headers["x-api-vendor"] as string;

        if (!vendor_id) {
            throw new BadRequestException("x-api-vendor Invalid!");
        }

        return await this.vendorService.getVendorProductTag(vendor_id, query);
    }

    @Post("product-tags")
    async createVendorProductTags(@Req() req: Request, @Body() body: any) {

        const vendor_id = req.headers["x-api-vendor"] as string;

        if (!vendor_id) {
            throw new BadRequestException("x-api-vendor Invalid!");
        }

        return await this.vendorService.createVendorProductTag(vendor_id, body);

    }

    @Get("product-types")
    async getVendorProductTypes(@Req() req: Request, @Query() query: VendorListParams) {

        const vendor_id = req.headers["x-api-vendor"] as string;

        if (!vendor_id) {
            throw new BadRequestException("x-api-vendor Invalid!");
        }

        return await this.vendorService.getVendorProductType(vendor_id, query);
    }

    @Post("product-types")
    async createVendorProductTypes(@Req() req: Request, @Body() body: any) {

        const vendor_id = req.headers["x-api-vendor"] as string;

        if (!vendor_id) {
            throw new BadRequestException("x-api-vendor Invalid!");
        }

        return await this.vendorService.createVendorProductType(vendor_id, body);

    }

    @Get("customer-groups")
    async getVendorCustomerGroups(@Req() req: Request, @Query() query: VendorListParams) {

        const vendor_id = req.headers["x-api-vendor"] as string;

        if (!vendor_id) {
            throw new BadRequestException("x-api-vendor Invalid!");
        }

        return await this.vendorService.getVendorCustomerGroup(vendor_id, query);
    }

    @Post("customer-groups")
    async createVendorCustomerGroups(@Req() req: Request, @Body() body: any) {

        const vendor_id = req.headers["x-api-vendor"] as string;

        if (!vendor_id) {
            throw new BadRequestException("x-api-vendor Invalid!");
        }

        return await this.vendorService.createVendorCustomerGroup(vendor_id, body);

    }

}
