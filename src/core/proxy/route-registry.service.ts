import { Injectable, Logger } from '@nestjs/common';
import { RouteConfig, ModuleRouteConfig } from '../../common/interfaces';

interface RegisteredRoute {
  pattern: RegExp;
  config: RouteConfig;
  moduleName: string;
}

@Injectable()
export class RouteRegistryService {
  private readonly logger = new Logger(RouteRegistryService.name);
  private readonly routes = new Map<string, RegisteredRoute>();
  private readonly moduleConfigs = new Map<string, ModuleRouteConfig>();

  /**
   * Register a module's route configuration
   */
  registerModule(config: ModuleRouteConfig): void {
    this.moduleConfigs.set(config.moduleName, config);

    for (const route of config.routes) {
      const key = this.buildRouteKey(route.method, route.path);
      const pattern = this.pathToRegex(route.path);

      this.routes.set(key, {
        pattern,
        config: route,
        moduleName: config.moduleName,
      });

      this.logger.log(
        `Registered route: ${route.method} ${route.path} [${config.moduleName}]`,
      );
    }
  }

  /**
   * Register a single route
   */
  registerRoute(
    moduleName: string,
    method: string,
    path: string,
    config: Partial<RouteConfig>,
  ): void {
    const key = this.buildRouteKey(method, path);
    const pattern = this.pathToRegex(path);

    const fullConfig: RouteConfig = {
      method: method as RouteConfig['method'],
      path,
      passThrough: config.passThrough ?? true,
      ...config,
    };

    this.routes.set(key, {
      pattern,
      config: fullConfig,
      moduleName,
    });

    this.logger.log(`Registered route: ${method} ${path} [${moduleName}]`);
  }

  /**
   * Find a matching route configuration for a request
   */
  findRoute(method: string, path: string): RegisteredRoute | null {
    // First, try exact match
    const exactKey = this.buildRouteKey(method, path);
    const exactMatch = this.routes.get(exactKey);
    if (exactMatch) {
      return exactMatch;
    }

    // Then, try pattern matching
    for (const [, route] of this.routes) {
      if (
        (route.config.method === method || route.config.method === 'ALL') &&
        route.pattern.test(path)
      ) {
        return route;
      }
    }

    return null;
  }

  /**
   * Check if a route should be passed through to Medusa
   */
  shouldPassThrough(method: string, path: string): boolean {
    const route = this.findRoute(method, path);

    // If no route is registered, default to pass-through
    if (!route) {
      return true;
    }

    return route.config.passThrough ?? true;
  }

  /**
   * Get module configuration
   */
  getModuleConfig(moduleName: string): ModuleRouteConfig | undefined {
    return this.moduleConfigs.get(moduleName);
  }

  /**
   * Get all registered routes
   */
  getAllRoutes(): Array<{ key: string; route: RegisteredRoute }> {
    return Array.from(this.routes.entries()).map(([key, route]) => ({
      key,
      route,
    }));
  }

  /**
   * Unregister all routes for a module
   */
  unregisterModule(moduleName: string): void {
    for (const [key, route] of this.routes) {
      if (route.moduleName === moduleName) {
        this.routes.delete(key);
      }
    }
    this.moduleConfigs.delete(moduleName);
    this.logger.log(`Unregistered all routes for module: ${moduleName}`);
  }

  /**
   * Build a route key from method and path
   */
  private buildRouteKey(method: string, path: string): string {
    return `${method.toUpperCase()}:${path}`;
  }

  /**
   * Convert a route path pattern to a RegExp
   * Supports :param syntax
   */
  private pathToRegex(path: string): RegExp {
    const escapedPath = path
      .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      .replace(/:[a-zA-Z_][a-zA-Z0-9_]*/g, '[^/]+');

    return new RegExp(`^${escapedPath}$`);
  }
}
