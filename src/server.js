import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { prisma } from './config/prisma.js';
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import editionRoutes from './routes/edition.routes.js';
import physicalCopyRoutes from './routes/physicalCopy.routes.js';
import readerRoutes from './routes/reader.routes.js';
import consultationRequestRoutes from './routes/consultationRequest.routes.js';
import catalogRoutes from './routes/catalog.routes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares globales
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Rutas de la API v1
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/editions', editionRoutes);
app.use('/api/v1/physical-copies', physicalCopyRoutes);
app.use('/api/v1/readers', readerRoutes);
app.use('/api/v1/consultation-requests', consultationRequestRoutes);
app.use('/api/v1', catalogRoutes);

// Healthcheck con Prisma ORM verificando hora del servidor y conteo de roles en Neon
app.get('/api/v1/health', async (req, res) => {
    try {
        const [timeRows, totalRoles] = await Promise.all([
            prisma.$queryRaw`SELECT NOW() AS server_time`,
            prisma.roles.count()
        ]);

        return res.status(200).json({
            message: 'API de la Hemeroteca conectada exitosamente a Neon PostgreSQL',
            database: {
                server_time: timeRows[0].server_time,
                total_roles: totalRoles
            }
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Error al conectar con Neon',
            error: error.message
        });
    }
});

// Middleware 404 para cualquier ruta no registrada
app.use((req, res) => {
    return res.status(404).json({
        message: 'Ruta no encontrada',
        type: 'error'
    });
});

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
