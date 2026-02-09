import { Injectable, Logger } from '@nestjs/common';
import { MedusaClientService } from 'src/core';
export interface VendorListParams {
    skip?: number;
    take?: number;
    q?: string;
}

@Injectable()
export class VendorPromotionService {
    private readonly logger = new Logger(VendorPromotionService.name);

    constructor(private readonly medusaClient: MedusaClientService) {

    }

    initQuery(params: VendorListParams, path: string) {
        const queryParams = new URLSearchParams();

        if (params?.skip) queryParams.append('skip', params.skip.toString());
        if (params?.take) queryParams.append('take', params.take.toString());
        if (params?.q) queryParams.append('q', params.q.toString());

        const queryString = queryParams.toString();

        const result = queryString ? path + `?${queryString}` : path;

        return result;
    }

    async getVendorPromotions(vendorId: string, params: VendorListParams) {

        const path = this.initQuery(params, `/admin/custom/vendors/promotions`);

        const response = await this.medusaClient.get(path, {
            authType: "secret",
            x_api_vendor: vendorId
        });

        return response;
    }

}
