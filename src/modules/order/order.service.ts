import { Inject, Injectable, Logger } from '@nestjs/common';
import { MedusaProduct, MedusaPaginatedResponse } from '../../common/interfaces';
import { MEDUSA_SDK } from 'src/config/medusa.provider';
import Medusa from '@medusajs/js-sdk';


@Injectable()
export class OrderService {
    private readonly logger = new Logger(OrderService.name);

    constructor(@Inject(MEDUSA_SDK)
    private readonly medusa: Medusa) { }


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

}
