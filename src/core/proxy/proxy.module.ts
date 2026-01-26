import { Module, Global } from '@nestjs/common';
import { StoreProxyController, AdminProxyController } from './proxy.controller';
import { ProxyService } from './proxy.service';
import { RouteRegistryService } from './route-registry.service';

@Global()
@Module({
  controllers: [StoreProxyController, AdminProxyController],
  providers: [ProxyService, RouteRegistryService],
  exports: [ProxyService, RouteRegistryService],
})
export class ProxyModule {}
