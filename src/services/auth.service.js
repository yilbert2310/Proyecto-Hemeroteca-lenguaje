import { prisma } from '../config/prisma.js';
import { comparePassword, generateToken } from '../utils/auth.utils.js';

export const authenticateUser = async (email, password) => {
    // password_hash se selecciona solo para verificación interna con Bcrypt y jamás sale del servicio
    const user = await prisma.users.findUnique({
        where: { email },
        select: {
            id: true,
            first_name: true,
            last_name: true,
            email: true,
            password_hash: true,
            status: true,
            roles: { select: { name: true } }
        }
    });

    if (!user) return null;

    if (user.status !== 'active') {
        const error = new Error('Tu cuenta se encuentra inactiva o suspendida');
        error.statusCode = 403;
        throw error;
    }

    const isPasswordValid = await comparePassword(password, user.password_hash);
    if (!isPasswordValid) return null;

    const now = new Date();
    await prisma.users.update({
        where: { id: user.id },
        data: { last_login: now, updated_at: now },
        select: { id: true }
    });

    const roleName = user.roles.name;
    const token = generateToken({
        id: user.id,
        email: user.email,
        role: roleName
    });

    return {
        user: {
            id: user.id,
            first_name: user.first_name,
            last_name: user.last_name,
            email: user.email,
            role: roleName
        },
        token
    };
};

// GET perfil del trabajador autenticado (nunca incluye password_hash)
export const getProfileService = async (userId) => {
    const user = await prisma.users.findUnique({
        where: { id: Number(userId) },
        select: {
            id: true,
            document_id: true,
            first_name: true,
            last_name: true,
            gender: true,
            email: true,
            phone: true,
            status: true,
            last_login: true,
            created_at: true,
            roles: {
                select: {
                    id: true,
                    name: true,
                    description: true
                }
            }
        }
    });

    if (!user) {
        const error = new Error('Usuario no encontrado');
        error.statusCode = 404;
        throw error;
    }

    return {
        ...user,
        role: user.roles.name
    };
};
