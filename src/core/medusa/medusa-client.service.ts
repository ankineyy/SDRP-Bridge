import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { AxiosRequestConfig, AxiosResponse } from 'axios';
import { Request } from 'express';
import { firstValueFrom } from 'rxjs';
import { transformRequestHeaders, getClientIp, buildProxyUrl } from '../../common/utils';

export type MedusaAuthType = 'published' | 'secret' | 'self';

export interface MedusaRequestConfig extends AxiosRequestConfig {
    /** Skip authentication header */
    skipAuth?: boolean;
    /** Authentication type: 'published' (default) or 'secret' */
    authType?: MedusaAuthType;
    /** User token for Bearer authentication (used with published key) */
    userToken?: string;

    x_api_vendor?: string;
}

@Injectable()
export class MedusaClientService implements OnModuleInit {
    private readonly logger = new Logger(MedusaClientService.name);
    private readonly baseUrl: string;
    private readonly publishedKey: string;
    private readonly secretKey: string;
    private readonly timeout: number;

    constructor(
        private readonly httpService: HttpService,
        private readonly configService: ConfigService,
    ) {
        this.baseUrl = this.configService.get<string>(
            'MEDUSA_BACKEND_URL',
            'http://localhost:9000',
        );
        this.publishedKey = this.configService.get<string>('MEDUSA_API_PUBLISHED_KEY', '');
        this.secretKey = this.configService.get<string>('MEDUSA_API_SECRET_KEY', '');
        this.timeout = this.configService.get<number>('MEDUSA_TIMEOUT', 30000);
    }

    onModuleInit() {
        this.logger.log(`Medusa Client initialized with base URL: ${this.baseUrl}`);
        if (this.publishedKey) {
            this.logger.log('Published API Key configured');
        }
        if (this.secretKey) {
            this.logger.log('Secret API Key configured');
        }
    }

    /**
     * Forward an incoming request directly to Medusa
     * Preserves method, path, query, headers, and body
     * Uses published key by default
     */
    async forward<T = any>(
        req: Request,
        overridePath?: string,
        authType: MedusaAuthType = 'published',
    ): Promise<AxiosResponse<T>> {
        const path = overridePath || req.path;
        const clientIp = getClientIp(req);
        const url = buildProxyUrl(this.baseUrl, path, req.query as Record<string, any>);

        const headers = transformRequestHeaders(req.headers, clientIp);

        // Extract user token from Authorization header if present
        const authHeader = req.headers.authorization;
        const userToken = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : undefined;
        // Apply authentication based on type
        this.applyAuth(headers, authType, userToken);

        this.logger.debug(`Forwarding ${req.method} ${path} to Medusa (auth: ${authType})`);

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
            this.logger.debug(`Medusa response: ${response.status} (${duration}ms)`);

            return response;
        } catch (error) {
            const duration = Date.now() - startTime;
            this.logger.error(`Medusa request failed: ${error.message} (${duration}ms)`);
            throw error;
        }
    }

    /**
     * Make a GET request to Medusa
     */
    async get<T = any>(path: string, config?: MedusaRequestConfig): Promise<AxiosResponse<T>> {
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
    async delete<T = any>(path: string, config?: MedusaRequestConfig): Promise<AxiosResponse<T>> {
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
        if (!config?.skipAuth) {
            this.applyAuth(
                headers,
                config?.authType || 'published',
                config?.userToken,
                config?.x_api_vendor,
            );
        }

        return headers;
    }

    /**
     * Apply authentication headers based on auth type
     */
    private applyAuth(
        headers: Record<string, string>,
        authType: MedusaAuthType,
        userToken?: string,
        xApiVendor?: string,
    ): void {
        if (authType === 'published') {
            // Published Key: x-publishable-api-key + optional Bearer token
            if (this.publishedKey) {
                headers['x-publishable-api-key'] = this.publishedKey;
            }
            if (userToken) {
                headers['Authorization'] = `Bearer ${userToken}`;
            }
        }
        if (authType === 'secret') {
            // Secret Key: Basic authentication
            if (this.secretKey) {
                headers['Authorization'] = `Basic ${this.secretKey}`;
            }
            if (userToken) {
                headers['Authorization'] = `Bearer ${userToken}`;
            }
            if (xApiVendor) {
                headers['x-api-vendor'] = xApiVendor;
            }
        } else if (authType === 'self') {
            // Self Key: Bearer token
            if (userToken) {
                headers['Authorization'] = `Bearer ${userToken}`;
            }
        }
    }
}
