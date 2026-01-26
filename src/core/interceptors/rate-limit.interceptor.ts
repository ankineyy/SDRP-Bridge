import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Request } from 'express';
import { getClientIp } from '../../common/utils';

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

/**
 * In-memory rate limiter interceptor
 * For production, consider using Redis-based solution
 */
@Injectable()
export class RateLimitInterceptor implements NestInterceptor {
  private readonly logger = new Logger(RateLimitInterceptor.name);
  private readonly store = new Map<string, RateLimitEntry>();
  private readonly defaultTtl = 60; // seconds
  private readonly defaultMax = 100; // requests per TTL

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<Request>();
    const clientIp = getClientIp(request);
    const path = request.path;

    // Create a key based on IP and path
    const key = `${clientIp}:${path}`;
    const now = Date.now();

    // Get or create rate limit entry
    let entry = this.store.get(key);

    if (!entry || now > entry.resetTime) {
      // Create new entry
      entry = {
        count: 1,
        resetTime: now + this.defaultTtl * 1000,
      };
      this.store.set(key, entry);
    } else {
      // Increment existing entry
      entry.count++;
    }

    // Check if rate limit exceeded
    if (entry.count > this.defaultMax) {
      const retryAfter = Math.ceil((entry.resetTime - now) / 1000);

      this.logger.warn(
        `Rate limit exceeded for ${clientIp} on ${path} (${entry.count}/${this.defaultMax})`,
      );

      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          message: 'Too many requests',
          retryAfter,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    // Add rate limit headers to response
    const response = context.switchToHttp().getResponse();
    response.setHeader('X-RateLimit-Limit', this.defaultMax);
    response.setHeader('X-RateLimit-Remaining', this.defaultMax - entry.count);
    response.setHeader(
      'X-RateLimit-Reset',
      Math.ceil(entry.resetTime / 1000),
    );

    return next.handle().pipe(
      catchError((error) => {
        return throwError(() => error);
      }),
    );
  }

  /**
   * Cleanup expired entries (call periodically)
   */
  cleanup(): void {
    const now = Date.now();
    let cleaned = 0;

    for (const [key, entry] of this.store) {
      if (now > entry.resetTime) {
        this.store.delete(key);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      this.logger.debug(`Cleaned up ${cleaned} expired rate limit entries`);
    }
  }
}
