import { Injectable, Logger } from '@nestjs/common';
import { initQuery } from 'src/common/utils/init-query.util';
import { QueryParams } from 'src/common/interfaces/query.interface';
import { MedusaClientService } from 'src/core';

@Injectable()
export class StockLocationService {
    private readonly logger = new Logger(StockLocationService.name);

    constructor(private readonly medusaClient: MedusaClientService) { }

    async createVendorStockLocation(vendorId: string, body: any) {

        const response = await this.medusaClient.post(`/admin/custom/vendors/stock-locations`, body, {
            authType: "secret",
            x_api_vendor: vendorId
        });

        return response.data;
    }

    async getVendorStockLocation(vendorId: string, params: QueryParams) {

        const path = initQuery(params, `/admin/custom/vendors/stock-locations`);

        const response = await this.medusaClient.get(path, {
            authType: "secret",
            x_api_vendor: vendorId
        });

        return response;
    }
}
