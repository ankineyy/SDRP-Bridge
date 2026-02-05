import { Module } from '@nestjs/common';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';
import { MedusaModule } from 'src/core';

@Module({
    imports: [MedusaModule],
    controllers: [OrderController],
    providers: [OrderService,],
    exports: [OrderService],
})
export class OrderModule { }
