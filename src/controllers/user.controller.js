import { createUserSchema, updateUserSchema } from '../models/user.schema.js';
import {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser
} from '../services/user.service.js';
import { handlePrismaError } from '../utils/prismaError.utils.js';

export const getUsersController = async (req, res) => {
    try {
        const users = await getAllUsers();
        return res.status(200).json({ total: users.length, data: users });
    } catch (error) {
        return handlePrismaError(error, res, { fallbackMessage: 'Error al listar usuarios' });
    }
};

export const getUserByIdController = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ message: 'El ID debe ser un número válido', type: 'error' });
        }

        const user = await getUserById(id);
        if (!user) {
            return res.status(404).json({ message: 'Usuario no encontrado', type: 'error' });
        }

        return res.status(200).json({ data: user });
    } catch (error) {
        return handlePrismaError(error, res, { fallbackMessage: 'Error al buscar usuario' });
    }
};

export const createUserController = async (req, res) => {
    try {
        const validation = createUserSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                message: 'Datos de usuario inválidos',
                type: 'error',
                errors: validation.error.issues.map((i) => i.message)
            });
        }

        const newUser = await createUser(validation.data);
        return res.status(201).json({
            message: 'Usuario registrado exitosamente con contraseña encriptada',
            data: newUser
        });
    } catch (error) {
        return handlePrismaError(error, res, {
            uniqueMessage: 'Ya existe un usuario registrado con ese correo o cédula',
            fkMessage: 'El role_id indicado no existe en la tabla de roles',
            fkStatus: 400,
            fallbackMessage: 'Error al crear usuario'
        });
    }
};

export const updateUserController = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ message: 'El ID debe ser un número válido', type: 'error' });
        }

        const validation = updateUserSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                message: 'Datos de actualización inválidos',
                type: 'error',
                errors: validation.error.issues.map((i) => i.message)
            });
        }

        const updatedUser = await updateUser(id, validation.data);
        if (!updatedUser) {
            return res.status(404).json({ message: 'Usuario no encontrado', type: 'error' });
        }

        return res.status(200).json({
            message: 'Usuario actualizado exitosamente',
            data: updatedUser
        });
    } catch (error) {
        return handlePrismaError(error, res, {
            uniqueMessage: 'Ya existe otro usuario registrado con ese correo o cédula',
            fkMessage: 'El role_id indicado no existe en la tabla de roles',
            fkStatus: 400,
            notFoundMessage: 'Usuario no encontrado',
            fallbackMessage: 'Error al actualizar usuario'
        });
    }
};

export const deleteUserController = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ message: 'El ID debe ser un número válido', type: 'error' });
        }

        const deletedUser = await deleteUser(id);
        if (!deletedUser) {
            return res.status(404).json({ message: 'Usuario no encontrado', type: 'error' });
        }

        return res.status(200).json({
            message: 'Usuario eliminado exitosamente',
            data: deletedUser
        });
    } catch (error) {
        return handlePrismaError(error, res, {
            fkMessage: 'No se puede eliminar: este empleado tiene ediciones o préstamos registrados en el historial',
            fkStatus: 409,
            notFoundMessage: 'Usuario no encontrado',
            fallbackMessage: 'Error al eliminar usuario'
        });
    }
};
