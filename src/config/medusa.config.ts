import { registerAs } from '@nestjs/config';

export default registerAs('medusa', () => ({
  backendUrl: process.env.MEDUSA_BACKEND_URL || 'http://localhost:9000',
  apiKey: process.env.MEDUSA_API_KEY || '',
  timeout: parseInt(process.env.MEDUSA_TIMEOUT, 10) || 30000,
  retryAttempts: parseInt(process.env.MEDUSA_RETRY_ATTEMPTS, 10) || 3,
  retryDelay: parseInt(process.env.MEDUSA_RETRY_DELAY, 10) || 1000,
}));
