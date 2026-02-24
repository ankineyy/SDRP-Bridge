import { Injectable, Logger } from '@nestjs/common';
import { Request, Response } from 'express';
import { MedusaAuthType, MedusaClientService } from '../medusa/medusa-client.service';
import { RouteRegistryService } from './route-registry.service';
import { transformResponseHeaders } from '../../common/utils';

@Injectable()
export class ProxyService {
    private readonly logger = new Logger(ProxyService.name);

    constructor(
        private readonly medusaClient: MedusaClientService,
        private readonly routeRegistry: RouteRegistryService,
    ) {}

    /**
     * Handle an incoming request by either forwarding to Medusa
     * or routing to a custom handler
     */
    async handleRequest(req: Request, res: Response): Promise<void> {
        const { method, path } = req;

        // Check if this route has custom handling
        const routeConfig = this.routeRegistry.findRoute(method, path);

        if (routeConfig && !routeConfig.config.passThrough) {
            // This route has a custom handler registered
            // The controller should handle this, not the proxy
            this.logger.debug(`Route ${method} ${path} has custom handler`);
            // Return without doing anything - let NestJS routing handle it
            return;
        }

        // Pass-through to Medusa
        await this.forwardToMedusa(req, res);
    }

    /**
     * Forward request to Medusa and stream response back
     */
    async forwardToMedusa(
        req: Request,
        res: Response,
        overridePath?: string,
        authType: MedusaAuthType = 'secret',
    ): Promise<void> {
        const path = overridePath || req.path;

        this.logger.debug(`Proxying ${req.method} ${path} to Medusa`);

        try {
            const response = await this.medusaClient.forward(req, overridePath, authType);

            // Set response status
            res.status(response.status);

            // Set response headers
            const headers = transformResponseHeaders(response.headers as Record<string, string>);
            for (const [key, value] of Object.entries(headers)) {
                res.setHeader(key, value);
            }

            // Send response body
            res.json(response.data);
        } catch (error) {
            // Let the exception filter handle errors
            throw error;
        }
    }

    /**
     * Forward request and return raw response (for further processing)
     */
    async forwardAndReturn<T = any>(req: Request, overridePath?: string): Promise<T> {
        const response = await this.medusaClient.forward<T>(req, overridePath);
        return response.data;
    }
}
