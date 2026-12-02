import { Pool, neonConfig } from '@neondatabase/serverless';
import ws from 'ws';
import dotenv from 'dotenv';

dotenv.config();

// Le indicamos a Neon que se conecte por WebSockets (puerto 443 HTTPS)
// evitando bloqueos del puerto 5432 en operadoras o redes externas
neonConfig.webSocketConstructor = ws;

export const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});