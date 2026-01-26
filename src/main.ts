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
  app.enableCors({
    origin: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-publishable-api-key'],
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: false, // Allow extra fields (pass-through to Medusa)
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Enable raw body for webhooks (if needed)
  // app.useBodyParser('raw', { limit: '10mb', type: 'application/json' });

  const port = process.env.PORT ?? 3001;
  await app.listen(port);

  logger.log(`🚀 Bridge Gateway running on http://localhost:${port}`);
  logger.log(`📡 Proxying to Medusa at ${process.env.MEDUSA_BACKEND_URL || 'http://localhost:9000'}`);
}

bootstrap();
