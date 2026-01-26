import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

// Configuration
import {
  medusaConfig,
  securityConfig,
  rateLimitConfig,
} from './config';

// Core modules
import { CoreModule } from './core';

// Feature modules
import { CartModule, ProductModule } from './modules';

// Health checks
import { HealthModule } from './health';

@Module({
  imports: [
    // Configuration with environment validation
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
      load: [medusaConfig, securityConfig, rateLimitConfig],
      cache: true,
    }),

    // Core bridge infrastructure
    CoreModule,

    // Feature modules (domain-specific logic)
    // Order matters: specific controllers before catch-all proxy
    CartModule,
    ProductModule,
    // Add more modules here as needed:
    // CustomerModule,
    // OrderModule,
    // PaymentModule,
    // ShippingModule,

    // Health checks
    HealthModule,
  ],
})
export class AppModule {}
