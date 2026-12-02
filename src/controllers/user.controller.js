import { createUserSchema, updateUserSchema } from '../models/user.schema.js';
import {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser
} from '../services/user.service.js';

export const getUsersController = async (req, res) => {
    try {
        const users = await getAllUsers();
        return res.status(200).json({ total: users.length, data: users });
    } catch (error) {
        return res.status(500).json({ message: 'Error al listar usuarios', error: error.message });
    }
};

export const getUserByIdController = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) {
            return res.status(400).json({ message: 'El ID debe ser un número válido', type: 'error' });
        }

        const user = await getUserById(id);
        if (!user) {
            return res.status(404).json({ message: 'Usuario no encontrado', type: 'error' });
        }

        return res.status(200).json({ data: user });
    } catch (error) {
        return res.status(500).json({ message: 'Error al buscar usuario', error: error.message });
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
        // 23505 = Código de PostgreSQL cuando se viola una columna UNIQUE (correo o cédula repetida)
        if (error.code === '23505') {
            return res.status(409).json({
                message: 'Ya existe un usuario registrado con ese correo o cédula',
                type: 'error'
            });
        }
        // 23503 = Código de PostgreSQL cuando el role_id enviado no existe en la tabla roles
        if (error.code === '23503') {
            return res.status(400).json({
                message: 'El role_id indicado no existe en la tabla de roles',
                type: 'error'
            });
        }
        return res.status(500).json({ message: 'Error al crear usuario', error: error.message });
    }
};

export const updateUserController = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) {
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
        return res.status(500).json({ message: 'Error al actualizar usuario', error: error.message });
    }
};

export const deleteUserController = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) {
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
        if (error.code === '23503') {
            return res.status(409).json({
                message: 'No se puede eliminar: este empleado tiene ediciones o préstamos registrados en el historial',
                type: 'error'
            });
        }
        return res.status(500).json({ message: 'Error al eliminar usuario', error: error.message });
    }
};