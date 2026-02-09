import { Injectable, Logger } from '@nestjs/common';
import { initQuery } from 'src/common/utils/init-query.util';
import { QueryParams } from 'src/common/interfaces/query.interface';
import { MedusaClientService } from 'src/core';

@Injectable()
export class VendorProductCategoryService {
    private readonly logger = new Logger(VendorProductCategoryService.name);

    constructor(private readonly medusaClient: MedusaClientService) { }

    async createVendorProductCategories(vendorId: string, body: any) {

        const response = await this.medusaClient.post(`/admin/custom/vendors/product-categories`, body, {
            authType: "secret",
            x_api_vendor: vendorId
        });

        return response.data;
    }

    async getVendorProductCategories(vendorId: string, params: QueryParams) {

        const path = initQuery(params, `/admin/custom/vendors/product-categories`);

        const response = await this.medusaClient.get(path, {
            authType: "secret",
            x_api_vendor: vendorId
        });

        return response;
    }
}
