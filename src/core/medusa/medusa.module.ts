import { Module, Global } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MedusaClientService } from './medusa-client.service';

@Global()
@Module({
  imports: [
    HttpModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        timeout: configService.get<number>('medusa.timeout', 30000),
        maxRedirects: 5,
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [MedusaClientService],
  exports: [MedusaClientService],
})
export class MedusaModule {}
