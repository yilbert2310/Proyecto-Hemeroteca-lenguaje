import { prisma } from '../config/prisma.js';
import { hashPassword } from '../utils/auth.utils.js';

const USER_PUBLIC_SELECT = {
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
    roles: { select: { name: true } }
};

const flattenUserRole = ({ roles, ...user }) => ({
    ...user,
    role: roles.name
});

// GET todos los usuarios (sin password_hash, con rol aplanado)
export const getAllUsers = async () => {
    const users = await prisma.users.findMany({
        select: USER_PUBLIC_SELECT,
        orderBy: { id: 'asc' }
    });
    return users.map(flattenUserRole);
};

// GET un solo usuario por ID
export const getUserById = async (id) => {
    const user = await prisma.users.findUnique({
        where: { id: Number(id) },
        select: USER_PUBLIC_SELECT
    });
    return user ? flattenUserRole(user) : null;
};

// POST crear trabajador con contraseña encriptada por Bcrypt
export const createUser = async (data) => {
    const passwordHash = await hashPassword(data.password);

    return await prisma.users.create({
        data: {
            role_id: data.role_id,
            document_id: data.document_id,
            first_name: data.first_name,
            last_name: data.last_name,
            gender: data.gender,
            email: data.email,
            password_hash: passwordHash,
            phone: data.phone ?? null
        },
        select: {
            id: true,
            role_id: true,
            document_id: true,
            first_name: true,
            last_name: true,
            gender: true,
            email: true,
            phone: true,
            status: true,
            created_at: true
        }
    });
};

// PUT actualización parcial de un usuario existente
export const updateUser = async (id, data) => {
    try {
        return await prisma.users.update({
            where: { id: Number(id) },
            data: {
                ...(data.role_id !== undefined && { role_id: data.role_id }),
                ...(data.first_name !== undefined && { first_name: data.first_name }),
                ...(data.last_name !== undefined && { last_name: data.last_name }),
                ...(data.gender !== undefined && { gender: data.gender }),
                ...(data.phone !== undefined && { phone: data.phone }),
                ...(data.status !== undefined && { status: data.status }),
                updated_at: new Date()
            },
            select: {
                id: true,
                role_id: true,
                document_id: true,
                first_name: true,
                last_name: true,
                gender: true,
                email: true,
                phone: true,
                status: true,
                updated_at: true
            }
        });
    } catch (error) {
        if (error?.code === 'P2025') return null;
        throw error;
    }
};

// DELETE eliminar un usuario por ID
export const deleteUser = async (id) => {
    try {
        return await prisma.users.delete({
            where: { id: Number(id) },
            select: {
                id: true,
                first_name: true,
                last_name: true,
                email: true
            }
        });
    } catch (error) {
        if (error?.code === 'P2025') return null;
        throw error;
    }
};
