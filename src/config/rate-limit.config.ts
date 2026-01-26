import { registerAs } from '@nestjs/config';

export default registerAs('rateLimit', () => ({
  ttl: parseInt(process.env.RATE_LIMIT_TTL, 10) || 60,
  max: parseInt(process.env.RATE_LIMIT_MAX, 10) || 100,
  // Per-endpoint overrides can be configured here
  endpoints: {
    '/store/auth': { ttl: 60, max: 10 },
    '/store/carts': { ttl: 60, max: 50 },
  },
}));
