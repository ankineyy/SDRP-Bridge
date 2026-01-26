import { SetMetadata } from '@nestjs/common';

export const SKIP_GLOBAL_INTERCEPTORS = 'skipGlobalInterceptors';

/**
 * Decorator to skip global interceptors (Transform, Logging, etc.)
 * Use this for controllers that need raw response (e.g., proxy controllers)
 *
 * @example
 * @SkipGlobalInterceptors()
 * @Controller('store')
 * export class StoreProxyController { ... }
 *
 * // Or on specific method
 * @SkipGlobalInterceptors()
 * @Get('raw')
 * getRaw() { ... }
 */
export const SkipGlobalInterceptors = () =>
  SetMetadata(SKIP_GLOBAL_INTERCEPTORS, true);
