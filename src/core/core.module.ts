import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';

// Modules
import { MedusaModule } from './medusa';
import { ProxyModule } from './proxy';

// Guards
import { IpWhitelistGuard, UserAgentGuard, AuthGuard } from './guards';

// Interceptors
import {
  LoggingInterceptor,
  RateLimitInterceptor,
  TransformInterceptor,
} from './interceptors';

// Filters
import { MedusaExceptionFilter } from '../common/exceptions';

@Global()
@Module({
  imports: [ConfigModule, MedusaModule, ProxyModule],
  providers: [
    // Global exception filter
    {
      provide: APP_FILTER,
      useClass: MedusaExceptionFilter,
    },
    // Global guards (applied in order)
    {
      provide: APP_GUARD,
      useClass: IpWhitelistGuard,
    },
    {
      provide: APP_GUARD,
      useClass: UserAgentGuard,
    },
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
    // Global interceptors (applied in order)
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: RateLimitInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
  ],
  exports: [MedusaModule, ProxyModule],
})
export class CoreModule {}

