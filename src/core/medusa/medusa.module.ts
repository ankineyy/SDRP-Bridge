import { Module, Global } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MedusaClientService } from './medusa-client.service';
import { MedusaProvider } from 'src/config/medusa.provider';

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
  providers: [MedusaClientService, MedusaProvider],
  exports: [MedusaClientService, MedusaProvider],
})
export class MedusaModule { }
