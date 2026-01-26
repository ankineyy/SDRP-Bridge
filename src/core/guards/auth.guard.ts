import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { IS_PUBLIC_KEY } from '../../common/decorators';

/**
 * Generic Auth Guard - validates that request has authorization
 * This can be extended to verify JWT, API keys, or forward to Medusa for verification
 */
@Injectable()
export class AuthGuard implements CanActivate {
  private readonly logger = new Logger(AuthGuard.name);

  constructor(private readonly reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Check if route is public
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();

    // Check for authorization header
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      // For now, allow requests without auth - Medusa will handle authentication
      // You can make this stricter based on your requirements
      this.logger.debug(`Request without auth header: ${request.method} ${request.path}`);
      return true;
    }

    // Validate auth format
    if (!authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Invalid authorization format');
    }

    const token = authHeader.substring(7);

    if (!token) {
      throw new UnauthorizedException('Token is required');
    }

    // Attach token to request for downstream use
    (request as any).authToken = token;

    // TODO: Optionally verify token locally or with Medusa
    // For now, just pass it through to Medusa
    return true;
  }
}
