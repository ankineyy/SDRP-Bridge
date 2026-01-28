import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  // Security middleware
  app.use(helmet());

  // CORS configuration
  const corsOrigins = process.env.CORS_ORIGINS?.split(',').map(origin => origin.trim());
  
  if (!corsOrigins && process.env.NODE_ENV === 'production') {
    throw new Error('CORS_ORIGINS must be set in production environment');
  }

  app.enableCors({
    origin: corsOrigins || '*',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-publishable-api-key'],
  });

  logger.log(`🔒 CORS enabled for origins: ${corsOrigins?.join(', ') || '*'}`);

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
    }),
  );

  // Enable raw body for webhooks (if needed)
  // app.useBodyParser('raw', { limit: '10mb', type: 'application/json' });

  const port = process.env.PORT ?? 3000;
  await app.listen(port);

  logger.log(`🚀 Bridge Gateway running on http://localhost:${port}`);
  logger.log(`📡 Proxying to Medusa at ${process.env.MEDUSA_BACKEND_URL || 'http://localhost:9000'}`);
}

bootstrap();
