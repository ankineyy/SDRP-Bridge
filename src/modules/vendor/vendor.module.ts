import { Module } from '@nestjs/common';
import { VendorService } from './vendor.service';
import { VendorController } from './vendor.controller';
import { VendorCustomerService } from './customer/customer.service';
import { VendorPromotionService } from './promotion/promotion.service';
import { VendorCampaignService } from './campaign/campaign.service';
import { VendorSalesChannelService } from './sales-channel/sales-channel.service';
import { StockLocationService } from './stock-location/stock-location.service';
import { VendorProductCategoryService } from './product-category/product-category.service';
import { VendorProductCollectionService } from './product-collection/product-collection.service';
import { VendorProductTagService } from './product-tag/product-tag.service';
import { VendorProductTypeService } from './product-type/product-type.service';
import { VendorCustomerGroupService } from './customer-group/customer-group.service';

@Module({
    controllers: [VendorController],
    providers: [VendorService, VendorSalesChannelService, VendorCustomerService, VendorPromotionService, VendorCampaignService, StockLocationService, VendorProductCategoryService, VendorProductCollectionService, VendorProductTagService, VendorProductTypeService, VendorCustomerGroupService],
    exports: [VendorService, VendorSalesChannelService, VendorCustomerService, VendorPromotionService, VendorCampaignService, StockLocationService, VendorProductCategoryService, VendorProductCollectionService, VendorProductTagService, VendorProductTypeService, VendorCustomerGroupService],
})
export class VendorModule { }
