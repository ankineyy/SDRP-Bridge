import { Inject, Injectable, Logger } from '@nestjs/common';
import { MEDUSA_SDK } from 'src/config/medusa.provider';
import Medusa from '@medusajs/js-sdk';
import { MedusaClientService } from 'src/core';
@Injectable()
export class OrderService {
    private readonly logger = new Logger(OrderService.name);

    constructor(
        @Inject(MEDUSA_SDK)
        private readonly medusa: Medusa,
        private readonly medusaClient: MedusaClientService,
    ) {}

    async getAllOrder(
        vendorId: string,
        params: {
            offset?: number;
            limit?: number;
            sales_channel_id?: string;
        },
    ) {
        const query = new URLSearchParams();
        if (params.offset) {
            query.append('offset', params.offset.toString());
        }
        if (params.limit) {
            query.append('limit', params.limit.toString());
        }
        if (params.sales_channel_id) {
            query.append('sales_channel_id', params.sales_channel_id);
        }

        const response = await this.medusaClient.get(`/admin/custom/orders?${query.toString()}`, {
            authType: 'secret',
            x_api_vendor: vendorId,
        });

        return response;
    }

    async editDraftOrder(id: string, vendorId: string, body: any) {
        const response = await this.medusaClient.post(`/admin/custom/orders/${id}`, body, {
            authType: 'secret',
            x_api_vendor: vendorId,
        });

        return response.data;
    }

    async getOrderDetail(id: string, vendorId: string) {
        const response = await this.medusaClient.get(`/admin/custom/orders/${id}`, {
            authType: 'secret',
            x_api_vendor: vendorId,
        });

        return response.data;
    }
}
