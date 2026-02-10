import { Injectable, Logger } from '@nestjs/common';
import { QueryParams } from 'src/common/interfaces/query.interface';
import { initQuery } from 'src/common/utils/init-query.util';
import { MedusaClientService } from 'src/core';
@Injectable()
export class VendorCustomerService {
    private readonly logger = new Logger(VendorCustomerService.name);

    constructor(private readonly medusaClient: MedusaClientService) {

    }

    async getVendorCustomers(vendorId: string, params: QueryParams) {

        const path = initQuery(params, `/admin/custom/vendors/customers`);

        const response = await this.medusaClient.get(path, {
            authType: "secret",
            x_api_vendor: vendorId
        });

        return response;
    }

}
