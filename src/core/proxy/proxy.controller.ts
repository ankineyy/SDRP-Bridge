import { Controller, All, Req, Res, Logger } from '@nestjs/common';
import { Request, Response } from 'express';
import { ProxyService } from './proxy.service';
import { SkipGlobalInterceptors } from '../../common/decorators';

/**
 * Catch-all proxy controller for Store API
 * Handles all requests that don't match specific module controllers
 *
 * NOTE: Uses @SkipGlobalInterceptors because we're handling the response
 * directly via res.json() - the TransformInterceptor would interfere
 */
@Controller('store')
@SkipGlobalInterceptors()
export class StoreProxyController {
  private readonly logger = new Logger(StoreProxyController.name);

  constructor(private readonly proxyService: ProxyService) {}

  /**
   * Catch-all route for /store/*
   * This should be loaded LAST so specific controllers take precedence
   */
  @All('*')
  async proxyStoreRequest(
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<void> {
    this.logger.debug(`Catch-all store proxy: ${req.method} ${req.path}`);
    await this.proxyService.forwardToMedusa(req, res, req.path, 'published');
  }
}

/**
 * Catch-all proxy controller for Admin API
 */
@Controller('admin')
@SkipGlobalInterceptors()
export class AdminProxyController {
  private readonly logger = new Logger(AdminProxyController.name);

  constructor(private readonly proxyService: ProxyService) {}

  /**
   * Catch-all route for /admin/*
   */
  @All('*')
  async proxyAdminRequest(
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<void> {
    this.logger.debug(`Catch-all admin proxy: ${req.method} ${req.path}`);
    await this.proxyService.forwardToMedusa(req, res, req.path, 'secret');
  }
}

