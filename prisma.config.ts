import { defineConfig, env } from 'prisma/config';
import 'dotenv/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    seed: '',
  },
  engine: 'classic',
  datasource: {
    url: env('DATABASE_URL'),
  },
});
