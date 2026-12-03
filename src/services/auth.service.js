import { prisma } from '../config/prisma.js';
import {
    comparePassword,
    generateTemporaryPassword,
    generateToken,
    hashPassword
} from '../utils/auth.utils.js';
import { sendRecoveryPasswordEmail } from '../utils/mail.utils.js';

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

// Recupera contraseña enviando clave temporal al correo y actualizando el hash solo si el envío fue exitoso
export const recoverPasswordService = async (email) => {
    const user = await prisma.users.findUnique({
        where: { email: email.toLowerCase() },
        select: {
            id: true,
            first_name: true,
            email: true,
            status: true
        }
    });

    if (!user) {
        const error = new Error('No existe ningún usuario registrado con ese correo electrónico');
        error.statusCode = 404;
        throw error;
    }

    if (user.status !== 'active') {
        const error = new Error('La cuenta no se encuentra activa para recuperar contraseña');
        error.statusCode = 403;
        throw error;
    }

    const temporaryPassword = generateTemporaryPassword(10);
    const newHash = await hashPassword(temporaryPassword);

    const mailResult = await sendRecoveryPasswordEmail({
        to: user.email,
        firstName: user.first_name,
        temporaryPassword
    });

    await prisma.users.update({
        where: { id: user.id },
        data: {
            password_hash: newHash,
            updated_at: new Date()
        },
        select: { id: true }
    });

    return {
        email: user.email,
        mailMode: mailResult.mode
    };
};
