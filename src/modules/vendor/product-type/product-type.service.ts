import { Injectable, Logger } from '@nestjs/common';
import { initQuery } from 'src/common/utils/init-query.util';
import { QueryParams } from 'src/common/interfaces/query.interface';
import { MedusaClientService } from 'src/core';

@Injectable()
export class VendorProductTypeService {
    private readonly logger = new Logger(VendorProductTypeService.name);

    constructor(private readonly medusaClient: MedusaClientService) { }

    async createVendorProductType(vendorId: string, body: any) {

        const response = await this.medusaClient.post(`/admin/custom/vendors/product-types`, body, {
            authType: "secret",
            x_api_vendor: vendorId
        });

        return response.data;
    }

    async getVendorProductType(vendorId: string, params: QueryParams) {

        const path = initQuery(params, `/admin/custom/vendors/product-types`);

        const response = await this.medusaClient.get(path, {
            authType: "secret",
            x_api_vendor: vendorId
        });

        return response;
    }
}
