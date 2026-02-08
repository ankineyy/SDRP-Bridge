// require-vendor-header.guard.ts
import {
    BadRequestException,
    CanActivate,
    ExecutionContext,
    Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { REQUIRE_X_API_VENDOR } from '../../common/decorators';

@Injectable()
export class RequireXApiVendorGuard implements CanActivate {
    constructor(private readonly reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        const required = this.reflector.getAllAndOverride<boolean>(
            REQUIRE_X_API_VENDOR,
            [context.getHandler(), context.getClass()],
        );

        if (!required) return true; // route không gắn decorator => bỏ qua ✅

        const req = context.switchToHttp().getRequest<Request & { headers: any; }>();
        const vendorId = req.headers['x-api-vendor'];

        if (!vendorId || typeof vendorId !== 'string' || vendorId.trim() === '') {
            throw new BadRequestException('x-api-vendor Invalid!');
        }

        return true;
    }
}
