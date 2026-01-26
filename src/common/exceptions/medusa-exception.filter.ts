import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { AxiosError } from 'axios';

interface MedusaErrorBody {
  type?: string;
  message?: string;
  code?: string;
}

@Catch()
export class MedusaExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(MedusaExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let errorType = 'unknown_error';
    let errorCode: string | undefined;

    // Handle Axios errors (from Medusa requests)
    if (this.isAxiosError(exception)) {
      const axiosError = exception as AxiosError<MedusaErrorBody>;

      if (axiosError.response) {
        // Medusa returned an error response
        status = axiosError.response.status;
        const data = axiosError.response.data;

        message = data?.message || axiosError.message;
        errorType = data?.type || 'medusa_error';
        errorCode = data?.code;

        this.logger.warn(
          `Medusa API error: ${status} - ${message}`,
          JSON.stringify({
            path: request.url,
            method: request.method,
            medusaStatus: status,
            errorType,
          }),
        );
      } else if (axiosError.request) {
        // No response received from Medusa
        status = HttpStatus.SERVICE_UNAVAILABLE;
        message = 'Medusa service is unavailable';
        errorType = 'service_unavailable';

        this.logger.error(
          `Medusa service unavailable: ${axiosError.message}`,
          axiosError.stack,
        );
      } else {
        // Request configuration error
        message = axiosError.message;
        errorType = 'request_error';

        this.logger.error(
          `Request configuration error: ${axiosError.message}`,
          axiosError.stack,
        );
      }
    }
    // Handle NestJS HTTP exceptions
    else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const responseBody = exception.getResponse();

      if (typeof responseBody === 'string') {
        message = responseBody;
      } else if (typeof responseBody === 'object') {
        message = (responseBody as any).message || exception.message;
        errorType = (responseBody as any).error || 'http_error';
      }
    }
    // Handle generic errors
    else if (exception instanceof Error) {
      message = exception.message;
      this.logger.error(`Unhandled error: ${message}`, exception.stack);
    }

    const errorResponse = {
      success: false,
      error: {
        type: errorType,
        message,
        code: errorCode,
        statusCode: status,
      },
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
    };

    response.status(status).json(errorResponse);
  }

  private isAxiosError(error: unknown): error is AxiosError {
    return (error as AxiosError).isAxiosError === true;
  }
}
