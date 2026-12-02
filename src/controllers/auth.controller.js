import { loginSchema } from '../models/auth.schema.js';
import { authenticateUser } from '../services/auth.service.js';

export const loginController = async (req, res) => {
    try {
        // 1. Validamos el JSON que llegó en req.body usando Zod
        const validation = loginSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                message: 'Información no válida',
                type: 'error',
                errors: validation.error.issues.map((issue) => issue.message)
            });
        }

        const { email, password } = validation.data;

        // 2. Pedimos al Service que verifique credenciales en Neon
        const authData = await authenticateUser(email, password);

        // 3. Si falló correo o clave -> 401 Unauthorized con mensaje genérico
        if (!authData) {
            return res.status(401).json({
                message: 'Credenciales inválidas',
                type: 'error'
            });
        }

        // 4. Todo correcto -> 200 OK con los datos del empleado y su Token JWT
        return res.status(200).json({
            message: 'Inicio de sesión exitoso',
            ...authData
        });
    } catch (error) {
        const status = error.statusCode || 500;
        return res.status(status).json({
            message: error.message || 'Error interno en el inicio de sesión',
            type: 'error'
        });
    }
};
