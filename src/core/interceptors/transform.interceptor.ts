import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Reflector } from '@nestjs/core';
import { SKIP_GLOBAL_INTERCEPTORS } from '../../common/decorators';

export interface StandardResponse<T = any> {
  status: 'success' | 'error';
  message: string;
  data: T;
}

@Injectable()
export class TransformInterceptor implements NestInterceptor {
  constructor(private reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const skipInterceptors = this.reflector.getAllAndOverride<boolean>(
      SKIP_GLOBAL_INTERCEPTORS,
      [context.getHandler(), context.getClass()],
    );

    if (skipInterceptors) {
      return next.handle();
    }

    return next.handle().pipe(
      map((data) => {
        // Nếu data đã có format response từ service
        if (data && typeof data === 'object' && 'status' in data) {
          const response = context.switchToHttp().getResponse();
          response.status(data.httpStatus || HttpStatus.OK);
          return {
            status: data.status,
            message: data.message,
            data: data.data,
          };
        }
        // Nếu data là lỗi
        if (data instanceof HttpException) {
          throw data;
        }
        // Nếu data là response thông thường
        return {
          status: 'success',
          message: 'Thành công',
          data: data,
        };
      }),
    );
  }
}
