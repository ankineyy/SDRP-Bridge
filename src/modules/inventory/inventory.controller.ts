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
import { GoodsReceiptService } from './goods-receipt/goods-receipt.service';
import { CreateGoodsReceiptDto } from './goods-receipt/dto/create.dto';

@Controller('custom/inventory')
export class InventoryController {
    constructor(private readonly goodsReceiptService: GoodsReceiptService) {}

    @Post('goods-receipt')
    async createGoodsReceipt(@Body() body: CreateGoodsReceiptDto, @Req() req: Request) {
             const vendorId = req.headers["x-api-vendor"] as string;
      
              if (!vendorId) {
                throw new BadRequestException('x-api-vendor header is required');
              }
      return this.goodsReceiptService.createGoodsReceipt(vendorId, body);
    }

    @Get('goods-receipt')
    async getListGoodsReceipt(@Req() req: Request, @Query() query: any) {
             const vendorId = req.headers["x-api-vendor"] as string;
      
              if (!vendorId) {
                throw new BadRequestException('x-api-vendor header is required');
              }
      return this.goodsReceiptService.getListGoodsReceipt(vendorId, query);
    }

    @Get('goods-receipt/:id')
    async getOneGoodsReceipt(@Req() req: Request, @Param('id') id: string) {
             const vendorId = req.headers["x-api-vendor"] as string;
      
              if (!vendorId) {
                throw new BadRequestException('x-api-vendor header is required');
              }
      return this.goodsReceiptService.getOneGoodsReceipt(vendorId, id);
    }
}