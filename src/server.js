import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { pool } from './config/db.js';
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

// Middlewares globales (se ejecutan en todas las peticiones que llegan)
app.use(helmet());          // Protege cabeceras de seguridad
app.use(cors());            // Permite conexión futura desde el Frontend
app.use(morgan('dev'));     // Muestra en consola cada petición recibida
app.use(express.json());    // Permite que Express entienda cuerpos en formato JSON

// Rutas de la API v1
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/editions', editionRoutes);
app.use('/api/v1/physical-copies', physicalCopyRoutes);
app.use('/api/v1/readers', readerRoutes);
app.use('/api/v1/consultation-requests', consultationRequestRoutes);
app.use('/api/v1', catalogRoutes);

// Primer Endpoint de prueba para verificar conexión real con Neon
app.get('/api/v1/health', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW() AS server_time, COUNT(*) AS total_roles FROM roles;');
        return res.status(200).json({
            message: 'API de la Hemeroteca conectada exitosamente a Neon PostgreSQL',
            database: result.rows[0]
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Error al conectar con Neon',
            error: error.message
        });
    }
});

// Middleware 404 para cualquier ruta no registrada (siempre después de todas las rutas)
app.use((req, res) => {
    return res.status(404).json({
        message: 'Ruta no encontrada',
        type: 'error'
    });
});

// Encendemos el servidor en el puerto 3000
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});