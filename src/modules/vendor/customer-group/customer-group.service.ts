import { Injectable, Logger } from '@nestjs/common';
import { initQuery } from 'src/common/utils/init-query.util';
import { QueryParams } from 'src/common/interfaces/query.interface';
import { MedusaClientService } from 'src/core';

@Injectable()
export class VendorCustomerGroupService {
    private readonly logger = new Logger(VendorCustomerGroupService.name);

    constructor(private readonly medusaClient: MedusaClientService) { }

    async createVendorCustomerGroup(vendorId: string, body: any) {

        const response = await this.medusaClient.post(`/admin/custom/vendors/customer-groups`, body, {
            authType: "secret",
            x_api_vendor: vendorId
        });

        return response.data;
    }

    async getVendorCustomerGroup(vendorId: string, params: QueryParams) {

        const path = initQuery(params, `/admin/custom/vendors/customer-groups`);

        const response = await this.medusaClient.get(path, {
            authType: "secret",
            x_api_vendor: vendorId
        });

        return response;
    }
}
