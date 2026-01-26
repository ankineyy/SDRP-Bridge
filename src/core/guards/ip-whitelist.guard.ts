import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { IS_PUBLIC_KEY } from '../../common/decorators';
import { getClientIp } from '../../common/utils';

@Injectable()
export class IpWhitelistGuard implements CanActivate {
  private readonly logger = new Logger(IpWhitelistGuard.name);
  private readonly ipWhitelist: string[];
  private readonly enabled: boolean;

  constructor(
    private readonly configService: ConfigService,
    private readonly reflector: Reflector,
  ) {
    this.ipWhitelist = this.configService.get<string[]>('security.ipWhitelist', []);
    this.enabled = this.configService.get<boolean>('security.enableIpCheck', false);
  }

  canActivate(context: ExecutionContext): boolean {
    // Skip if IP check is disabled
    if (!this.enabled) {
      return true;
    }

    // Skip for public routes
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    // If whitelist is empty, allow all
    if (this.ipWhitelist.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const clientIp = getClientIp(request);

    const isAllowed = this.isIpAllowed(clientIp);

    if (!isAllowed) {
      this.logger.warn(`Blocked request from IP: ${clientIp}`);
      throw new ForbiddenException('Access denied from your IP address');
    }

    return true;
  }

  private isIpAllowed(ip: string): boolean {
    // Check exact match
    if (this.ipWhitelist.includes(ip)) {
      return true;
    }

    // Check if it's localhost (various forms)
    const localhostVariants = ['127.0.0.1', '::1', 'localhost', '::ffff:127.0.0.1'];
    if (
      this.ipWhitelist.some((allowed) => localhostVariants.includes(allowed)) &&
      localhostVariants.includes(ip)
    ) {
      return true;
    }

    // TODO: Add CIDR range support if needed

    return false;
  }
}
