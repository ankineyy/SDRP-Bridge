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
                              ├── Guards (IP, Agent, Auth)
                              ├── Interceptors (Rate Limit, Logging, Cache)
                              ├── Custom Controllers (Cart, Product, ...)
                              └── Catch-all Proxy Controller
```

## Features

- 🔒 **Security Guards**: IP Whitelist, User Agent validation, Authentication
- ⚡ **Rate Limiting**: In-memory rate limiter with per-IP-per-path tracking
- 📝 **Request Logging**: Comprehensive request/response logging with sensitive data redaction
- 💾 **Response Caching**: In-memory cache for GET requests
- 🔄 **Dynamic Proxy**: Catch-all proxy for pass-through endpoints
- 🛠️ **Custom Logic**: Per-module customization with typed DTOs
- 📦 **Modular Design**: Easy to add new Medusa modules
- ✨ **Global Response Transform**: Automatic wrapping of responses in standard format
  ```json
  {
    "status": "success",
    "message": "Thành công",
    "data": { ... }
  }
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
| `MEDUSA_API_KEY` | Medusa publishable API key | - |
| `IP_WHITELIST` | Comma-separated allowed IPs | - |
| `ENABLE_IP_CHECK` | Enable IP whitelist | `false` |
| `RATE_LIMIT_TTL` | Rate limit window (seconds) | `60` |
| `RATE_LIMIT_MAX` | Max requests per window | `100` |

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

## Custom vs Pass-through Routes

### Custom Route (with business logic)
```typescript
@Post(':id/line-items')
async addLineItem(@Param('id') cartId: string, @Body() dto: AddLineItemDto) {
  // Custom validation, transformation, logging
  return this.cartService.addLineItem(cartId, dto);
}
```

### Pass-through Route (direct proxy)
```typescript
@Get('*')
async proxyAll(@Req() req: Request, @Res() res: Response) {
  await this.proxyService.forwardToMedusa(req, res);
}
```

## Global Response Transformation

Tất cả responses từ controllers sẽ tự động được wrap trong format chuẩn:

```json
{
  "status": "success",
  "message": "Thành công",
  "data": {
    // Your actual response data
  }
}
```

### Skip Global Interceptors

Đối với controllers cần trả raw response (như proxy controllers), sử dụng `@SkipGlobalInterceptors()`:

```typescript
// Skip cho cả controller
@Controller('store')
@SkipGlobalInterceptors()
export class StoreProxyController {
  @All('*')
  async proxyAll(@Req() req, @Res() res) {
    // Response sẽ không bị transform
    await this.proxyService.forwardToMedusa(req, res);
  }
}

// Hoặc skip cho từng method
@Controller('store/carts')
export class CartController {
  @Get(':id')
  @SkipGlobalInterceptors() // Chỉ method này skip transform
  async getCart(@Param('id') id: string) {
    return this.cartService.getCart(id);
  }
}
```

**Khi nào nên skip:**
- ✅ Proxy controllers (trả response trực tiếp từ Medusa)
- ✅ File downloads, streaming responses
- ✅ Webhooks cần exact response format
- ❌ Các API endpoints thông thường (để có consistent response format)

## API Endpoints

### Health
- `GET /health` - Health check
- `GET /health/ready` - Readiness probe
- `GET /health/live` - Liveness probe

### Store API (proxied from Medusa)
- `GET /store/products` - List products
- `GET /store/products/:id` - Get product
- `POST /store/carts` - Create cart
- `POST /store/carts/:id/line-items` - Add item to cart
- ... (all other Medusa endpoints)

### Admin API (proxied from Medusa)
- `ALL /admin/*` - All admin endpoints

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
