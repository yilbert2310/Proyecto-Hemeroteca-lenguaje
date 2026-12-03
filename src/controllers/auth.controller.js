import { loginSchema, recoverPasswordSchema } from '../models/auth.schema.js';
import {
    authenticateUser,
    getProfileService,
    recoverPasswordService
} from '../services/auth.service.js';

export const loginController = async (req, res) => {
    try {
        const validation = loginSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                message: 'Información no válida',
                type: 'error',
                errors: validation.error.issues.map((issue) => issue.message)
            });
        }

        const { email, password } = validation.data;
        const authData = await authenticateUser(email, password);

        if (!authData) {
            return res.status(401).json({
                message: 'Credenciales inválidas',
                type: 'error'
            });
        }

        return res.status(200).json({
            message: 'Inicio de sesión exitoso',
            ...authData
        });
    } catch (error) {
        const status = error.statusCode || 500;
        return res.status(status).json({
            message: error.statusCode ? error.message : 'Error interno en el inicio de sesión',
            type: 'error'
        });
    }
};

// Devuelve el perfil del trabajador autenticado a partir de req.user.id (JWT)
export const profileController = async (req, res) => {
    try {
        const profile = await getProfileService(req.user.id);
        return res.status(200).json({
            message: 'Perfil obtenido exitosamente',
            user: profile
        });
    } catch (error) {
        const status = error.statusCode || 500;
        return res.status(status).json({
            message: error.statusCode ? error.message : 'Error interno al obtener el perfil',
            type: 'error'
        });
    }
};

// Genera y envía una contraseña temporal al correo electrónico registrado
export const recoverPasswordController = async (req, res) => {
    try {
        const validation = recoverPasswordSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                message: 'Información no válida',
                type: 'error',
                errors: validation.error.issues.map((issue) => issue.message)
            });
        }

        const result = await recoverPasswordService(validation.data.email);
        return res.status(200).json({
            message: 'Se ha enviado una nueva contraseña a tu correo electrónico',
            data: result
        });
    } catch (error) {
        const status = error.statusCode || 500;
        return res.status(status).json({
            message: error.statusCode ? error.message : 'Error interno al recuperar la contraseña',
            type: 'error'
        });
    }
};
