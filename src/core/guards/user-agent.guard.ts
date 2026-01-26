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

@Injectable()
export class UserAgentGuard implements CanActivate {
  private readonly logger = new Logger(UserAgentGuard.name);
  private readonly allowedUserAgents: string[];
  private readonly enabled: boolean;

  constructor(
    private readonly configService: ConfigService,
    private readonly reflector: Reflector,
  ) {
    this.allowedUserAgents = this.configService.get<string[]>(
      'security.allowedUserAgents',
      [],
    );
    this.enabled = this.configService.get<boolean>(
      'security.enableUserAgentCheck',
      false,
    );
  }

  canActivate(context: ExecutionContext): boolean {
    // Skip if UA check is disabled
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

    // If allowed list is empty, allow all
    if (this.allowedUserAgents.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const userAgent = request.headers['user-agent'] || '';

    const isAllowed = this.isUserAgentAllowed(userAgent);

    if (!isAllowed) {
      this.logger.warn(`Blocked request with User-Agent: ${userAgent}`);
      throw new ForbiddenException('Access denied for your client');
    }

    return true;
  }

  private isUserAgentAllowed(userAgent: string): boolean {
    // Check if any allowed pattern matches
    return this.allowedUserAgents.some((pattern) => {
      // Support simple wildcard matching
      if (pattern.includes('*')) {
        const regexPattern = pattern.replace(/\*/g, '.*');
        return new RegExp(regexPattern, 'i').test(userAgent);
      }
      // Exact or partial match
      return userAgent.toLowerCase().includes(pattern.toLowerCase());
    });
  }
}
