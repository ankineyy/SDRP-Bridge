import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request } from 'express';

interface CacheEntry {
  data: any;
  expiresAt: number;
}

/**
 * Simple in-memory cache interceptor for GET requests
 * For production, consider using Redis or NestJS CacheModule
 */
@Injectable()
export class CacheInterceptor implements NestInterceptor {
  private readonly logger = new Logger(CacheInterceptor.name);
  private readonly cache = new Map<string, CacheEntry>();
  private readonly defaultTtl = 300; // 5 minutes in seconds

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<Request>();

    // Only cache GET requests
    if (request.method !== 'GET') {
      return next.handle();
    }

    // Skip cache for authenticated requests (may have user-specific data)
    if (request.headers.authorization) {
      return next.handle();
    }

    const cacheKey = this.buildCacheKey(request);
    const now = Date.now();

    // Check cache
    const cached = this.cache.get(cacheKey);
    if (cached && now < cached.expiresAt) {
      this.logger.debug(`Cache hit: ${cacheKey}`);
      return of(cached.data);
    }

    // Execute request and cache result
    return next.handle().pipe(
      tap((data) => {
        if (data) {
          this.cache.set(cacheKey, {
            data,
            expiresAt: now + this.defaultTtl * 1000,
          });
          this.logger.debug(`Cache set: ${cacheKey}`);
        }
      }),
    );
  }

  /**
   * Build cache key from request
   */
  private buildCacheKey(request: Request): string {
    const { path, query } = request;
    const queryString = Object.keys(query)
      .sort()
      .map((key) => `${key}=${query[key]}`)
      .join('&');

    return queryString ? `${path}?${queryString}` : path;
  }

  /**
   * Invalidate cache entries matching a path pattern
   */
  invalidate(pathPattern: string | RegExp): void {
    let invalidated = 0;

    for (const key of this.cache.keys()) {
      if (typeof pathPattern === 'string') {
        if (key.startsWith(pathPattern)) {
          this.cache.delete(key);
          invalidated++;
        }
      } else {
        if (pathPattern.test(key)) {
          this.cache.delete(key);
          invalidated++;
        }
      }
    }

    this.logger.debug(
      `Invalidated ${invalidated} cache entries matching: ${pathPattern}`,
    );
  }

  /**
   * Clear all cache
   */
  clearAll(): void {
    const size = this.cache.size;
    this.cache.clear();
    this.logger.debug(`Cleared ${size} cache entries`);
  }

  /**
   * Cleanup expired entries
   */
  cleanup(): void {
    const now = Date.now();
    let cleaned = 0;

    for (const [key, entry] of this.cache) {
      if (now > entry.expiresAt) {
        this.cache.delete(key);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      this.logger.debug(`Cleaned up ${cleaned} expired cache entries`);
    }
  }
}
