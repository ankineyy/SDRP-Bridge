import { Injectable, Logger } from '@nestjs/common';
import { MedusaClientService } from '../../../core/medusa';
import { StockLocationLevelUpdate } from '../../../common/interfaces';

@Injectable()
export class StockService {
  private readonly logger = new Logger(StockService.name);

  constructor(private readonly medusaClient: MedusaClientService) {}

  /**
   * Update stock location level
   * POST /admin/custom/products/stock/location-level
   */
  async updateStockLevel(vendorId: string, data: StockLocationLevelUpdate) {
    this.logger.debug(`Updating stock level for variant ${data.variant_id} at location ${data.location_id}`);

    const response = await this.medusaClient.post(
      '/admin/custom/products/stock/location-level',
      data,
      {
        authType: 'secret',
        x_api_vendor: vendorId,
      }
    );

    return response.data;
  }
}
