import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaNeon } from '@prisma/adapter-neon';
import { neonConfig } from '@neondatabase/serverless';
import ws from 'ws';

const connectionString = process.env.DATABASE_URL || '';

// En Neon usa WebSockets (puerto 443) para evitar bloqueos de puerto 5432; en local usa PrismaClient estándar
const createPrismaClient = () => {
    if (connectionString.includes('neon.tech')) {
        neonConfig.webSocketConstructor = ws;
        const adapter = new PrismaNeon({ connectionString });
        return new PrismaClient({ adapter });
    }
    return new PrismaClient();
};

export const prisma = createPrismaClient();
