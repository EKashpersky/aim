import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import { config } from 'dotenv';

import * as schema from './schema';

config({ path: '.env.local' });



const client = postgres(process.env.DATABASE_URL!);
export const db = drizzle(client, { schema });