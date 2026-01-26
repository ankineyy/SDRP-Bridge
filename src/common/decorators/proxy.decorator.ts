import { SetMetadata } from '@nestjs/common';

export const PROXY_PATH_KEY = 'proxyPath';

export interface ProxyOptions {
  /** Override the target path in Medusa (default: use request path) */
  targetPath?: string;
  /** Transform request before sending to Medusa */
  transformRequest?: boolean;
  /** Transform response before sending to client */
  transformResponse?: boolean;
  /** Cache the response (TTL in seconds) */
  cacheTtl?: number;
}

/**
 * Decorator to configure proxy behavior for an endpoint
 * @example
 * @Proxy({ targetPath: '/store/products', cacheTtl: 300 })
 * @Get('products')
 * getProducts() { ... }
 */
export const Proxy = (options?: ProxyOptions) =>
  SetMetadata(PROXY_PATH_KEY, options || {});
