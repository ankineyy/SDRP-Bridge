import { Module, Global } from '@nestjs/common';
import { StoreProxyController, AdminProxyController, AuthProxyController } from './proxy.controller';
import { ProxyService } from './proxy.service';
import { RouteRegistryService } from './route-registry.service';

@Global()
@Module({
  controllers: [StoreProxyController, AdminProxyController, AuthProxyController],
  providers: [ProxyService, RouteRegistryService],
  exports: [ProxyService, RouteRegistryService],
})
export class ProxyModule {}
