import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import path from 'node:path';

config();

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT ?? '5432', 10),
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  uuidExtension: 'pgcrypto',

  entities: [
    path.join(process.cwd(), 'src/**/*.entity{.ts,.js}'),
  ],

  migrations: [
    path.join(process.cwd(), 'src/database/migrations/*{.ts,.js}'),
  ],
});
