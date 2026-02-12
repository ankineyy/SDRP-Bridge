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
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { VendorModule } from './modules/vendor';
import { OrderModule } from './modules/order/order.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { APP_GUARD } from '@nestjs/core';
import { RequireXApiVendorGuard } from './core/guards/x-api-vendor.guard';
@Module({
  imports: [
    // Configuration with environment validation
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
      load: [medusaConfig, securityConfig, rateLimitConfig],
      cache: true,
    }),

    // Feature modules (domain-specific logic)
    // IMPORTANT: Must be imported BEFORE CoreModule
    // so specific routes match before catch-all proxy
    CartModule,
    ProductModule,
    VendorModule,
    OrderModule,
    InventoryModule,
    // Add more modules here as needed:
    // CustomerModule,
    // OrderModule,
    // PaymentModule,
    // ShippingModule,

    // Core bridge infrastructure (contains catch-all proxy controllers)
    // MUST be imported AFTER feature modules
    CoreModule,

    // Health checks
    HealthModule,
  ],

  controllers: [AppController],
  providers: [AppService, {
    provide: APP_GUARD,
    useClass: RequireXApiVendorGuard,
  },],
  exports: [],
})
export class AppModule { }
