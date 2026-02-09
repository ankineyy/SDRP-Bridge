import { Injectable, Logger } from '@nestjs/common';
import { initQuery } from 'src/common/utils/init-query.util';
import { QueryParams } from 'src/common/interfaces/query.interface';
import { MedusaClientService } from 'src/core';

@Injectable()
export class VendorProductCollectionService {
    private readonly logger = new Logger(VendorProductCollectionService.name);

    constructor(private readonly medusaClient: MedusaClientService) { }

    async getVendorProductCollection(vendorId: string, params: QueryParams) {

        const path = initQuery(params, `/admin/custom/vendors/product-collections`);

        const response = await this.medusaClient.get(path, {
            authType: "secret",
            x_api_vendor: vendorId
        });

        return response;

    }
}
