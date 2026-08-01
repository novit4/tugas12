import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Aktifkan CORS agar frontend React (port berbeda) bisa mengakses API
  app.enableCors({
    origin: 'http://localhost:5173',
    credentials: true,
  });

  // Validasi otomatis untuk semua DTO (RegisterDto, LoginDto, dll)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`🚀 Backend berjalan di http://localhost:${port}`);
}
bootstrap();
