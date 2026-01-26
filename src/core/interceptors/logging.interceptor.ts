import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request, Response } from 'express';
import { getClientIp } from '../../common/utils';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    const { method, path, query, body } = request;
    const clientIp = getClientIp(request);
    const userAgent = request.headers['user-agent'] || '';
    const startTime = Date.now();

    // Log request
    this.logger.log(
      `→ ${method} ${path} | IP: ${clientIp} | UA: ${userAgent.substring(0, 50)}`,
    );

    // Log request body for non-GET requests (redact sensitive data)
    if (method !== 'GET' && body && Object.keys(body).length > 0) {
      const sanitizedBody = this.sanitizeBody(body);
      this.logger.debug(`Request body: ${JSON.stringify(sanitizedBody)}`);
    }

    // Log query params
    if (Object.keys(query).length > 0) {
      this.logger.debug(`Query params: ${JSON.stringify(query)}`);
    }

    return next.handle().pipe(
      tap({
        next: (data) => {
          const duration = Date.now() - startTime;
          const statusCode = response.statusCode;

          this.logger.log(
            `← ${method} ${path} | ${statusCode} | ${duration}ms`,
          );

          // Log response size
          if (data) {
            const responseSize = JSON.stringify(data).length;
            this.logger.debug(`Response size: ${responseSize} bytes`);
          }
        },
        error: (error) => {
          const duration = Date.now() - startTime;
          const statusCode = error.status || 500;

          this.logger.error(
            `← ${method} ${path} | ${statusCode} | ${duration}ms | ${error.message}`,
          );
        },
      }),
    );
  }

  /**
   * Remove sensitive fields from request body for logging
   */
  private sanitizeBody(body: Record<string, any>): Record<string, any> {
    const sensitiveFields = [
      'password',
      'token',
      'access_token',
      'refresh_token',
      'api_key',
      'secret',
      'credit_card',
      'card_number',
      'cvv',
      'ssn',
    ];

    const sanitized = { ...body };

    for (const field of sensitiveFields) {
      if (field in sanitized) {
        sanitized[field] = '[REDACTED]';
      }
    }

    return sanitized;
  }
}
