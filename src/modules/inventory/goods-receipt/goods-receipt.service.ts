import { Injectable, Logger } from '@nestjs/common';
import { MedusaClientService } from '../../../core/medusa';
import { CreateGoodsReceiptDto } from './dto/create.dto';

export interface GoodsReceiptListParams {
  page?: number;
  limit?: number;
  q?: string;
}

@Injectable()
export class GoodsReceiptService {
  private readonly logger = new Logger(GoodsReceiptService.name);

  constructor(private readonly medusaClient: MedusaClientService) {}

  /**
   * Get list of goods receipts
   * GET /admin/custom/vendors/inventory/goods-receipts
   */
  async getListGoodsReceipt(vendorId: string, params?: GoodsReceiptListParams) {

    const response = await this.medusaClient.get(
      '/admin/custom/vendors/inventory/goods-receipts',
      {
        authType: 'secret',
        x_api_vendor: vendorId,
        params,
      }
    );

    return response;
  }

  /**
   * Update stock location level
   * POST /admin/custom/products/stock/location-level
   */
  async createGoodsReceipt(vendorId: string, data: CreateGoodsReceiptDto) {
    const response = await this.medusaClient.post(
      '/admin/custom/vendors/inventory/goods-receipts',
      data,
      {
        authType: 'secret',
        x_api_vendor: vendorId,
      }
    );

    return response;
  }

  async getOneGoodsReceipt(vendorId: string, id: string) {
    const response = await this.medusaClient.get(
      `/admin/custom/vendors/inventory/goods-receipts/${id}`,
      {
        authType: 'secret',
        x_api_vendor: vendorId,
      }
    );

    return response;
  }
}
