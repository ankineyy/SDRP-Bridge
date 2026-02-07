import { Injectable, Logger } from '@nestjs/common';
import { MedusaClientService } from '../../core/medusa';
import { MedusaProduct, MedusaPaginatedResponse } from '../../common/interfaces';
export interface VendorListParams {
    skip?: number;
    take?: number;
    q?: string;
}

@Injectable()
export class VendorService {
    private readonly logger = new Logger(VendorService.name);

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

    async createVendorSaleChannel(vendorId: string, body: any) {

        const response = await this.medusaClient.post(`/admin/custom/vendors/sales-channels`, body, {
            authType: "secret",
            x_api_vendor: vendorId
        });

        return response.data;
    }

    async getVendorSaleChannel(vendorId: string, params: VendorListParams) {

        const path = this.initQuery(params, `/admin/custom/vendors/sales-channels`);

        const response = await this.medusaClient.get(path, {
            authType: "secret",
            x_api_vendor: vendorId
        });

        return response;
    }


    async createVendorStockLocation(vendorId: string, body: any) {

        const response = await this.medusaClient.post(`/admin/custom/vendors/stock-locations`, body, {
            authType: "secret",
            x_api_vendor: vendorId
        });

        return response.data;
    }

    async getVendorStockLocation(vendorId: string, params: VendorListParams) {

        const path = this.initQuery(params, `/admin/custom/vendors/stock-locations`);

        const response = await this.medusaClient.get(path, {
            authType: "secret",
            x_api_vendor: vendorId
        });

        return response;
    }

    async createVendorProductCategories(vendorId: string, body: any) {

        const response = await this.medusaClient.post(`/admin/custom/vendors/product-categories`, body, {
            authType: "secret",
            x_api_vendor: vendorId
        });

        return response.data;
    }

    async getVendorProductCategories(vendorId: string, params: VendorListParams) {

        const path = this.initQuery(params, `/admin/custom/vendors/product-categories`);

        const response = await this.medusaClient.get(path, {
            authType: "secret",
            x_api_vendor: vendorId
        });

        return response;
    }

    async getVendorProductCollection(vendorId: string, params: VendorListParams) {

        const path = this.initQuery(params, `/admin/custom/vendors/product-collections`);

        const response = await this.medusaClient.get(path, {
            authType: "secret",
            x_api_vendor: vendorId
        });

        return response;
    }

    async createVendorProductTag(vendorId: string, body: any) {

        const response = await this.medusaClient.post(`/admin/custom/vendors/product-tags`, body, {
            authType: "secret",
            x_api_vendor: vendorId
        });

        return response.data;
    }

    async getVendorProductTag(vendorId: string, params: VendorListParams) {

        const path = this.initQuery(params, `/admin/custom/vendors/product-tags`);

        const response = await this.medusaClient.get(path, {
            authType: "secret",
            x_api_vendor: vendorId
        });

        return response;
    }

    async createVendorProductType(vendorId: string, body: any) {

        const response = await this.medusaClient.post(`/admin/custom/vendors/product-types`, body, {
            authType: "secret",
            x_api_vendor: vendorId
        });

        return response.data;
    }

    async getVendorProductType(vendorId: string, params: VendorListParams) {

        const path = this.initQuery(params, `/admin/custom/vendors/product-types`);

        const response = await this.medusaClient.get(path, {
            authType: "secret",
            x_api_vendor: vendorId
        });

        return response;
    }

    async createVendorCustomerGroup(vendorId: string, body: any) {

        const response = await this.medusaClient.post(`/admin/custom/vendors/customer-groups`, body, {
            authType: "secret",
            x_api_vendor: vendorId
        });

        return response.data;
    }

    async getVendorCustomerGroup(vendorId: string, params: VendorListParams) {

        const path = this.initQuery(params, `/admin/custom/vendors/customer-groups`);

        const response = await this.medusaClient.get(path, {
            authType: "secret",
            x_api_vendor: vendorId
        });

        return response;
    }
}
