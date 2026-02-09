import { Injectable, Logger } from '@nestjs/common';
import { MedusaClientService } from '../../../core/medusa';
import { QueryParams } from '../../../common/interfaces/query.interface';
import { initQuery } from '../../../common/utils/init-query.util';

export interface VendorListParams extends QueryParams { }

@Injectable()
export class VendorSalesChannelService {
    private readonly logger = new Logger(VendorSalesChannelService.name);

    constructor(private readonly medusaClient: MedusaClientService) { }

    async createVendorSaleChannel(vendorId: string, body: any) {

        const response = await this.medusaClient.post(`/admin/custom/vendors/sales-channels`, body, {
            authType: "secret",
            x_api_vendor: vendorId
        });

        return response.data;
    }

    async getVendorSaleChannel(vendorId: string, params: VendorListParams) {

        const path = initQuery(params, `/admin/custom/vendors/sales-channels`);

        const response = await this.medusaClient.get(path, {
            authType: "secret",
            x_api_vendor: vendorId
        });

        return response;
    }
}
