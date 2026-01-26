# Backend Bridge - NestJS API Gateway for Medusa JS

A smart API Gateway/Bridge that proxies requests from NextJS Frontend to Medusa JS Backend with customizable middleware, guards, and interceptors.

## Architecture

```
┌─────────────────┐     ┌──────────────────────────────────┐     ┌─────────────────┐
│  NextJS Frontend│────▶│      NestJS Bridge Gateway       │────▶│  Medusa Backend │
│                 │     │                                  │     │                 │
│  localhost:3000 │     │  localhost:3001                  │     │  localhost:9000 │
└─────────────────┘     └──────────────────────────────────┘     └─────────────────┘
                              │
                              ├── /admin/* ──────────────────────▶ Direct Proxy (Admin API)
                              ├── /store/* ──────────────────────▶ Direct Proxy (Store API)
                              ├── /custom/* ────────────────────▶ NestJS Custom Modules
                              │   ├── Guards (IP, Agent, Auth)
                              │   ├── Interceptors (Transform, Rate Limit, Logging)
                              │   └── Custom Business Logic
                              └── /health ──────────────────────▶ Health Checks
```

### Routing Strategy

**Direct Proxy Routes** (No transformation):
- `/admin/*` → Medusa Admin API (uses secret key)
- `/store/*` → Medusa Store API (uses publishable key)
- Returns raw Medusa response format

**Custom Routes** (With NestJS processing):
- `/custom/admin/*` → Custom admin modules with business logic
- `/custom/store/*` → Custom store modules with business logic
- Returns transformed response: `{ status, message, data }`

## Features

- � **Dual Routing Strategy**: 
  - Direct proxy (`/admin/*`, `/store/*`) for standard Medusa API
  - Custom routes (`/custom/*`) for business logic with full NestJS processing
- �🔒 **Security Guards**: IP Whitelist, User Agent validation, Authentication (applies to `/custom/*`)
- ⚡ **Rate Limiting**: In-memory rate limiter with per-IP-per-path tracking
- 📝 **Request Logging**: Comprehensive request/response logging with sensitive data redaction
- � **Direct Medusa Proxy**: Zero-overhead passthrough for standard Medusa endpoints
- 🛠️ **Custom Logic**: Per-module customization with typed DTOs on `/custom/*` routes
- 📦 **Modular Design**: Easy to add new custom modules
- ✨ **Selective Response Transform**: Automatic wrapping for custom routes only
  ```json
  // Custom routes (/custom/*) return:
  {
    "status": "success",
    "message": "Thành công",
    "data": { ... }
  }
  
  // Proxy routes (/admin/*, /store/*) return raw Medusa format
  ```

## Project Structure

```
src/
├── main.ts                    # Application entry point
├── app.module.ts              # Root module
├── config/                    # Configuration files
│   ├── medusa.config.ts       # Medusa connection settings
│   ├── security.config.ts     # Security settings
│   └── rate-limit.config.ts   # Rate limiting settings
├── common/                    # Shared utilities
│   ├── decorators/            # Custom decorators (@Public, @Proxy, etc.)
│   ├── exceptions/            # Exception filters
│   ├── interfaces/            # TypeScript interfaces
│   └── utils/                 # Utility functions
├── core/                      # Core bridge infrastructure
│   ├── guards/                # Security guards
│   ├── interceptors/          # Request/response interceptors
│   ├── medusa/                # Medusa HTTP client
│   └── proxy/                 # Proxy engine & route registry
├── modules/                   # Domain-specific modules
│   ├── cart/                  # Cart module (custom logic example)
│   └── product/               # Product module (pass-through example)
└── health/                    # Health check endpoints
```

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env with your settings
```

### 3. Run Development Server

```bash
npm run start:dev
```

### 4. Test Health Endpoint

```bash
curl http://localhost:3001/health
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Bridge server port | `3001` |
| `MEDUSA_BACKEND_URL` | Medusa backend URL | `http://localhost:9000` |
| `MEDUSA_PUBLISHED_KEY` | Medusa publishable API key (for Store API) | - |
| `MEDUSA_SECRET_KEY` | Medusa secret API key (for Admin API) | - |
| `IP_WHITELIST` | Comma-separated allowed IPs | - |
| `ENABLE_IP_CHECK` | Enable IP whitelist | `false` |
| `RATE_LIMIT_TTL` | Rate limit window (seconds) | `60` |
| `RATE_LIMIT_MAX` | Max requests per window | `100` |

## Medusa API Authentication

Bridge hỗ trợ 2 loại authentication với Medusa:

### 1. Published Key (Store API)
Dùng cho Store API endpoints (`/store/*`):
- Header: `x-publishable-api-key: <MEDUSA_PUBLISHED_KEY>`
- Optional user token: `Authorization: Bearer <user_token>`

```typescript
// Example: Get products with published key
await medusaClient.get('/store/products', {
  authType: 'published', // default
  userToken: 'user_jwt_token', // optional
});
```

### 2. Secret Key (Admin API)
Dùng cho Admin API endpoints (`/admin/*`):
- Header: `Authorization: Basic <MEDUSA_SECRET_KEY>`

```typescript
// Example: Get orders with secret key
await medusaClient.get('/admin/orders', {
  authType: 'secret',
});
```

### Usage trong Controllers

```typescript
@Injectable()
export class CartService {
  constructor(private medusaClient: MedusaClientService) {}

  // Store API - uses published key
  async getCart(cartId: string, userToken?: string) {
    return this.medusaClient.get(`/store/carts/${cartId}`, {
      authType: 'published',
      userToken,
    });
  }

  // Admin API - uses secret key
  async getAllCarts() {
    return this.medusaClient.get('/admin/carts', {
      authType: 'secret',
    });
  }
}
```

## Adding a New Module

1. Create module folder:
```
src/modules/customer/
├── customer.module.ts
├── customer.controller.ts
├── customer.service.ts
├── dto/
│   └── *.dto.ts
└── index.ts
```

2. Add to `src/modules/index.ts`:
```typescript
export * from './customer';
```

3. Import in `src/app.module.ts`:
```typescript
import { CustomerModule } from './modules';

@Module({
  imports: [
    // ...
    CustomerModule,
  ],
})
```

## Routing Examples

### Direct Proxy (Raw Medusa Response)
```typescript
// proxy.controller.ts
@Controller('admin')  // or 'store'
export class AdminProxyController {
  @All('*')
  async proxyAdminRequest(@Req() req: Request, @Res() res: Response) {
    // Direct passthrough - no transformation
    await this.proxyService.forwardToMedusa(req, res, req.path, 'secret');
  }
}

// Frontend calls: GET /admin/products
// Response: { products: [...], count: 10 }  ← Raw Medusa format
```

### Custom Route (With NestJS Processing)
```typescript
// product.controller.ts
@Controller('custom/admin/products')
export class ProductController {
  @Get()
  async listProducts(@Query() query: ProductListParams) {
    // Custom validation, caching, business logic
    return this.productService.listProducts(query);
  }
}

// Frontend calls: GET /custom/admin/products
// Response: { status: 'success', message: 'Thành công', data: {...} }
```

## Response Format Strategy

### Direct Proxy Routes (`/admin/*`, `/store/*`)

Trả về **raw Medusa response** - không có transformation:

```typescript
// GET /admin/products
{
  "products": [
    { "id": "prod_123", "title": "Product 1" }
  ],
  "count": 10,
  "offset": 0,
  "limit": 20
}
```

**Lý do:** 
- ✅ Tương thích 100% với Medusa SDK và documentation
- ✅ Zero overhead - không có processing
- ✅ FE có thể dùng Medusa client libraries trực tiếp

**Implementation:**
```typescript
@Controller('admin')
export class AdminProxyController {
  @All('*')
  async proxyAdminRequest(@Req() req: Request, @Res() res: Response) {
    // Using @Res() bypasses all interceptors automatically
    await this.proxyService.forwardToMedusa(req, res, req.path, 'secret');
  }
}
```

### Custom Routes (`/custom/*`)

Trả về **transformed response** với format chuẩn:

```typescript
// GET /custom/admin/products
{
  "status": "success",
  "message": "Thành công",
  "data": {
    "products": [
      { "id": "prod_123", "title": "Product 1" }
    ],
    "count": 10
  }
}
```

**Lý do:**
- ✅ Consistent API format cho custom logic
- ✅ Dễ handle errors với standardized structure
- ✅ Có thể thêm metadata (status, message, pagination)

**Implementation:**
```typescript
@Controller('custom/admin/products')
export class ProductController {
  @Get()
  async listProducts(@Query() query: ProductListParams) {
    const data = await this.productService.listProducts(query);
    return data; // TransformInterceptor tự động wrap
  }
}
```

### Skipping Interceptors (Advanced)

Nếu cần skip transformation cho specific custom routes:

```typescript
@Controller('custom/webhooks')
export class WebhookController {
  @Post('medusa')
  @SkipGlobalInterceptors() // Skip cho method này
  async handleWebhook(@Body() payload: any) {
    // Return exact format required by webhook
    return { received: true };
  }
}
```

## API Endpoints

### Health
- `GET /health` - Health check
- `GET /health/ready` - Readiness probe
- `GET /health/live` - Liveness probe

### Direct Proxy Routes (Raw Medusa Format)

**Store API:**
- `GET /store/products` - List products
- `GET /store/products/:id` - Get product details
- `POST /store/carts` - Create cart
- `POST /store/carts/:id/line-items` - Add item to cart
- `ALL /store/*` - All other Medusa Store API endpoints

**Admin API:**
- `GET /admin/products` - List products (admin)
- `GET /admin/orders` - List orders
- `POST /admin/products` - Create product
- `ALL /admin/*` - All other Medusa Admin API endpoints

### Custom Routes (Transformed Format)

**Custom Admin:**
- `GET /custom/admin/products` - List products with caching
- `GET /custom/admin/products/:id` - Get product with custom logic
- `POST /custom/admin/carts` - Create cart with custom defaults
- `POST /custom/admin/carts/:id/line-items` - Add item with validation

**Note:** Add more custom routes by creating new modules in `src/modules/`

## Scripts

```bash
# Development
npm run start:dev

# Build
npm run build

# Production
npm run start:prod

# Lint
npm run lint

# Test
npm run test
```

## License

UNLICENSED - Private project
