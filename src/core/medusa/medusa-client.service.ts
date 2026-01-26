import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { AxiosRequestConfig, AxiosResponse } from 'axios';
import { Request } from 'express';
import { firstValueFrom } from 'rxjs';
import {
  transformRequestHeaders,
  getClientIp,
  buildProxyUrl,
} from '../../common/utils';

export interface MedusaRequestConfig extends AxiosRequestConfig {
  /** Skip authentication header */
  skipAuth?: boolean;
}

@Injectable()
export class MedusaClientService implements OnModuleInit {
  private readonly logger = new Logger(MedusaClientService.name);
  private readonly baseUrl: string;
  private readonly apiKey: string;
  private readonly timeout: number;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.baseUrl = this.configService.get<string>(
      'medusa.backendUrl',
      'http://localhost:9000',
    );
    this.apiKey = this.configService.get<string>('medusa.apiKey', '');
    this.timeout = this.configService.get<number>('medusa.timeout', 30000);
  }

  onModuleInit() {
    this.logger.log(`Medusa Client initialized with base URL: ${this.baseUrl}`);
  }

  /**
   * Forward an incoming request directly to Medusa
   * Preserves method, path, query, headers, and body
   */
  async forward<T = any>(
    req: Request,
    overridePath?: string,
  ): Promise<AxiosResponse<T>> {
    const path = overridePath || req.path;
    const clientIp = getClientIp(req);
    const url = buildProxyUrl(this.baseUrl, path, req.query as Record<string, any>);

    const headers = transformRequestHeaders(req.headers, clientIp);

    // Add API key if configured
    if (this.apiKey) {
      headers['x-publishable-api-key'] = this.apiKey;
    }

    this.logger.debug(`Forwarding ${req.method} ${path} to Medusa`);

    const startTime = Date.now();

    try {
      const response = await firstValueFrom(
        this.httpService.request<T>({
          method: req.method as any,
          url,
          headers,
          data: req.body,
          timeout: this.timeout,
        }),
      );

      const duration = Date.now() - startTime;
      this.logger.debug(
        `Medusa response: ${response.status} (${duration}ms)`,
      );

      return response;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `Medusa request failed: ${error.message} (${duration}ms)`,
      );
      throw error;
    }
  }

  /**
   * Make a GET request to Medusa
   */
  async get<T = any>(
    path: string,
    config?: MedusaRequestConfig,
  ): Promise<AxiosResponse<T>> {
    const url = buildProxyUrl(this.baseUrl, path);
    const headers = this.buildHeaders(config);

    return firstValueFrom(
      this.httpService.get<T>(url, { ...config, headers, timeout: this.timeout }),
    );
  }

  /**
   * Make a POST request to Medusa
   */
  async post<T = any>(
    path: string,
    data?: any,
    config?: MedusaRequestConfig,
  ): Promise<AxiosResponse<T>> {
    const url = buildProxyUrl(this.baseUrl, path);
    const headers = this.buildHeaders(config);

    return firstValueFrom(
      this.httpService.post<T>(url, data, { ...config, headers, timeout: this.timeout }),
    );
  }

  /**
   * Make a PUT request to Medusa
   */
  async put<T = any>(
    path: string,
    data?: any,
    config?: MedusaRequestConfig,
  ): Promise<AxiosResponse<T>> {
    const url = buildProxyUrl(this.baseUrl, path);
    const headers = this.buildHeaders(config);

    return firstValueFrom(
      this.httpService.put<T>(url, data, { ...config, headers, timeout: this.timeout }),
    );
  }

  /**
   * Make a PATCH request to Medusa
   */
  async patch<T = any>(
    path: string,
    data?: any,
    config?: MedusaRequestConfig,
  ): Promise<AxiosResponse<T>> {
    const url = buildProxyUrl(this.baseUrl, path);
    const headers = this.buildHeaders(config);

    return firstValueFrom(
      this.httpService.patch<T>(url, data, { ...config, headers, timeout: this.timeout }),
    );
  }

  /**
   * Make a DELETE request to Medusa
   */
  async delete<T = any>(
    path: string,
    config?: MedusaRequestConfig,
  ): Promise<AxiosResponse<T>> {
    const url = buildProxyUrl(this.baseUrl, path);
    const headers = this.buildHeaders(config);

    return firstValueFrom(
      this.httpService.delete<T>(url, { ...config, headers, timeout: this.timeout }),
    );
  }

  /**
   * Build headers for Medusa requests
   */
  private buildHeaders(config?: MedusaRequestConfig): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };

    if (this.apiKey && !config?.skipAuth) {
      headers['x-publishable-api-key'] = this.apiKey;
    }

    return headers;
  }
}
