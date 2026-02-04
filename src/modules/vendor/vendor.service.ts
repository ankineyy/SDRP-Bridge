import { Injectable, Logger } from '@nestjs/common';
import { MedusaClientService } from '../../core/medusa';
import { MedusaProduct, MedusaPaginatedResponse } from '../../common/interfaces';


@Injectable()
export class VendorService {
    private readonly logger = new Logger(VendorService.name);

    constructor(private readonly medusaClient: MedusaClientService) { }

    async createVendorSaleChannel(vendorId: string, body: any) {

        const response = await this.medusaClient.post(`/admin/custom/vendors/sales-channels`, body, {
            authType: "secret",
            x_api_vendor: vendorId
        })

        return {
            status: "success",
            message: "Thành công",
            data: response.data
        }
    }


    async getVendorSaleChannel(vendorId: string) {

        const response = await this.medusaClient.get(`/admin/custom/vendors/sales-channels`, {
            authType: "secret",
            x_api_vendor: vendorId
        })

        return {
            status: "success",
            message: "Thành công",
            data: response.data
        }
    }


    async createVendorStockLocation(vendorId: string, body: any) {

        const response = await this.medusaClient.post(`/admin/custom/vendors/stock-locations`, body, {
            authType: "secret",
            x_api_vendor: vendorId
        })

        return {
            status: "success",
            message: "Thành công",
            data: response.data
        }
    }

    async getVendorStockLocation(vendorId: string) {

        const response = await this.medusaClient.get(`/admin/custom/vendors/stock-locations`, {
            authType: "secret",
            x_api_vendor: vendorId
        })

        return {
            status: "success",
            message: "Thành công",
            data: response.data
        }
    }
}
