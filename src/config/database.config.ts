import { registerAs } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export default registerAs(
  'database',
  (): TypeOrmModuleOptions => ({
    type: 'postgres',
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT ?? '5432', 10),
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    uuidExtension: 'pgcrypto',

    autoLoadEntities: true,

    synchronize: false,

    logging: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],

    retryAttempts: 5,
    retryDelay: 3000,

    migrations: [__dirname + '/../database/migrations/*{.ts,.js}'],
    migrationsRun: false,
  }),
);
