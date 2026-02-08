import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Decorator to mark an endpoint as public (no auth required)
 * @example
 * @Public()
 * @Get('health')
 * healthCheck() { return { status: 'ok' }; }
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);


export const REQUIRE_X_API_VENDOR = 'REQUIRE_X_API_VENDOR';

export const RequireXApiVendor = () => SetMetadata(REQUIRE_X_API_VENDOR, true);