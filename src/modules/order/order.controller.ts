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
    Patch,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ProxyService } from '../../core/proxy';
import { SkipGlobalInterceptors } from '../../common/decorators/skip-global-interceptors.decorator';
import { OrderService } from './order.service';
/**
 * Product Controller - Admin API for product management
 *
 * Uses secret key authentication for admin operations
 */
@Controller('custom/admin/orders')
export class OrderController {
    private readonly logger = new Logger(OrderController.name);

    constructor(
        private readonly orderService: OrderService,
        private readonly proxyService: ProxyService,
    ) { }

    @Get()
    async getVendorProductCollections(@Query('fields') fields?: string,
        @Query('offset') offset?: number,
        @Query('limit') limit?: number,
        @Query('sales_channel_id') sales_channel_id?: string[]) {

        const salesChannelIds = sales_channel_id
            ? Array.isArray(sales_channel_id)
                ? sales_channel_id
                : [sales_channel_id]
            : undefined;

        return await this.orderService.getAllOrder({
            fields,
            offset: offset ? Number(offset) : 0,
            limit: limit ? Number(limit) : 10,
            sales_channel_id: salesChannelIds
        });
    }

    @Patch(":id/draft")
    async createDraftOrder(@Param("id") id: string, @Body() order: any, @Req() req: Request) {
        const vendorId = req.headers["x-api-vendor"] as string;
        return await this.orderService.createDraftOrder(id, vendorId, order);
    }

}   
