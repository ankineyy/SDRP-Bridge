import { Module } from '@nestjs/common';
import { GoodsReceiptService } from './goods-receipt/goods-receipt.service';
import { InventoryController } from './inventory.controller';

@Module({
  controllers: [InventoryController],
  providers: [GoodsReceiptService],
  exports: [GoodsReceiptService],
})
export class InventoryModule {}
