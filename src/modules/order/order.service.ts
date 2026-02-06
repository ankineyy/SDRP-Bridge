import { Inject, Injectable, Logger } from '@nestjs/common';
import { MedusaProduct, MedusaPaginatedResponse } from '../../common/interfaces';
import { MEDUSA_SDK } from 'src/config/medusa.provider';
import Medusa from '@medusajs/js-sdk';
import { MedusaClientService } from 'src/core';


@Injectable()
export class OrderService {
    private readonly logger = new Logger(OrderService.name);

    constructor(@Inject(MEDUSA_SDK)
    private readonly medusa: Medusa,
        private readonly medusaClient: MedusaClientService) { }


    async getAllOrder(params: {
        fields?: string;
        offset?: number;
        limit?: number;
        sales_channel_id?: string[];
    }) {
        return await this.medusa.admin.order.list({
            ...params,
        });
    }
    async createDraftOrder(id: string, vendorId: string, body: any) {

        const response = await this.medusaClient.patch(`/admin/custom/orders/${id}`, body, {
            authType: "secret",
            x_api_vendor: vendorId
        });

        return response.data;
    }

}
