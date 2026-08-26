import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');

  app.enableCors({
    origin: ['http://localhost:4200', '*'],
    methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });

  // Forzar que tome el puerto de Railway o por defecto el 8080 si no viene definido
  const port = process.env.PORT || 8080;
  await app.listen(port, '0.0.0.0');
  
  console.log(`Aplicación corriendo en el puerto: ${port}`);
}

bootstrap();