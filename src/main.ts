import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import * as express from 'express';
import { join } from 'node:path';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(helmet());

  const origins = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173').split(',').map((origin) => origin.trim()).filter(Boolean);
  app.enableCors({ origin: origins, credentials: true, methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS', allowedHeaders: 'Content-Type,Authorization,X-Request-ID' });
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }));

  const swaggerConfig = new DocumentBuilder().setTitle('Addis Eats API').setDescription('NestJS capstone backend').setVersion('2.0').addBearerAuth().build();
  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, swaggerConfig));

  const expressApp = app.getHttpAdapter().getInstance();
  expressApp.use('/uploads', express.static(join(process.cwd(), 'public', 'uploads')));

  const port = Number(process.env.PORT) || 4000;
  await app.listen(port, '127.0.0.1');
  console.log(`Addis Eats NestJS API running at http://127.0.0.1:${port}`);
  console.log(`Swagger docs: http://127.0.0.1:${port}/api/docs`);
}
bootstrap();
