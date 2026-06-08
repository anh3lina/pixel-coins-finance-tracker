import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { initFirebase } from './auth/firebase';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  initFirebase();

  app.setGlobalPrefix('api');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,       // strip unknown fields
      forbidNonWhitelisted: true,
      transform: true,       // auto-transform types (e.g. string -> number)
    }),
  );

  app.enableCors({
    origin: 'http://localhost:5173', // Vite dev server
    credentials: true,
  });

  await app.listen(process.env.PORT ?? 3001);
  console.log(`🚀 Server running on http://localhost:${process.env.PORT ?? 3001}/api`);
}

bootstrap();
