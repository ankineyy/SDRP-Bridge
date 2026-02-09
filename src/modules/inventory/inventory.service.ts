import { Injectable, Logger } from '@nestjs/common';
import { MedusaClientService } from '../../core/medusa';



@Injectable()
export class InventoryService {
  private readonly logger = new Logger(InventoryService.name);

  constructor(private readonly medusaClient: MedusaClientService) { }


}
