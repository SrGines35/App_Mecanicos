import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');

  app.enableCors({
    // Permite peticiones de tu entorno local (Angular) y de cualquier frontend en producción (puedes ajustarlo si lo prefieres)
    origin: ['http://localhost:4200', '*'], 
    methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });

  // Railway requiere '0.0.0.0' para escuchar peticiones externas y process.env.PORT para el puerto dinámico
  const port = process.env.PORT ?? 3000;
  await app.listen(port, '0.0.0.0');
  
  console.log(`Aplicación corriendo en el puerto: ${port}`);
}

bootstrap();