export interface RouteConfig {
  /** HTTP method */
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'ALL';

  /** Route path pattern (supports :param syntax) */
  path: string;

  /** Whether this route should be proxied directly without custom logic */
  passThrough?: boolean;

  /** Custom handler function name in the target controller */
  handler?: string;

  /** Target controller class name */
  controller?: string;

  /** Guards to apply for this route */
  guards?: string[];

  /** Rate limit override for this specific route */
  rateLimit?: {
    ttl: number;
    max: number;
  };

  /** Whether this route requires authentication */
  requiresAuth?: boolean;

  /** Custom metadata */
  metadata?: Record<string, any>;
}

export interface ModuleRouteConfig {
  /** Module name (e.g., 'cart', 'product', 'customer') */
  moduleName: string;

  /** Base path for this module (e.g., '/store/carts') */
  basePath: string;

  /** Routes configuration */
  routes: RouteConfig[];

  /** Default behavior: passThrough or custom */
  defaultBehavior: 'passThrough' | 'custom';
}
