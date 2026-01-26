import { SetMetadata } from '@nestjs/common';

export const BYPASS_PROXY_KEY = 'bypassProxy';

/**
 * Decorator to mark an endpoint that should NOT be proxied to Medusa
 * Use this for custom endpoints that handle logic entirely within the bridge
 * @example
 * @BypassProxy()
 * @Post('custom-checkout')
 * customCheckout() { ... }
 */
export const BypassProxy = () => SetMetadata(BYPASS_PROXY_KEY, true);
