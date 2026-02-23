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
    async getVendorOrders(@Req() req: Request,
        @Query('offset') offset?: number,
        @Query('limit') limit?: number,
        @Query('sales_channel_id') sales_channel_id?: string) {

        const vendorId = req.headers["x-api-vendor"] as string;

        return await this.orderService.getAllOrder(vendorId, {
            offset: offset ? Number(offset) : 0,
            limit: limit ? Number(limit) : 10,
            sales_channel_id: sales_channel_id
        });
    }

    @Post(":id/draft")
    async editDraftOrder(@Param("id") id: string, @Body() order: any, @Req() req: Request) {
        const vendorId = req.headers["x-api-vendor"] as string;
        return await this.orderService.editDraftOrder(id, vendorId, order);
    }


    @Get(":id/draft")
    async getOrderDetail(@Param("id") id: string, @Req() req: Request) {
        const vendorId = req.headers["x-api-vendor"] as string;
        return await this.orderService.getOrderDetail(id, vendorId);
    }
}   
