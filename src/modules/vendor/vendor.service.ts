import { Injectable, Logger } from '@nestjs/common';
import { MedusaClientService } from '../../core/medusa';
import { MedusaProduct, MedusaPaginatedResponse } from '../../common/interfaces';
import { initQuery } from 'src/common/utils/init-query.util';
import { QueryParams } from 'src/common/interfaces/query.interface';

@Injectable()
export class VendorService {
    private readonly logger = new Logger(VendorService.name);

    constructor(private readonly medusaClient: MedusaClientService) { }
}
