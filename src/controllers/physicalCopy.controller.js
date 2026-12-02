import { createPhysicalCopySchema, updatePhysicalCopySchema } from '../models/physicalCopy.schema.js';
import {
    getAllPhysicalCopies,
    createPhysicalCopy,
    updatePhysicalCopy,
    deletePhysicalCopy
} from '../services/physicalCopy.service.js';

export const getPhysicalCopiesController = async (req, res) => {
    try {
        const copies = await getAllPhysicalCopies();
        return res.status(200).json({ total: copies.length, data: copies });
    } catch (error) {
        return res.status(500).json({
            message: 'Error al listar ejemplares físicos',
            type: 'error',
            error: error.message
        });
    }
};

export const createPhysicalCopyController = async (req, res) => {
    try {
        const validation = createPhysicalCopySchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                message: 'Datos de ejemplar físico inválidos',
                type: 'error',
                errors: validation.error.issues.map((i) => i.message)
            });
        }

        const newCopy = await createPhysicalCopy(validation.data);
        return res.status(201).json({
            message: 'Ejemplar físico registrado exitosamente',
            data: newCopy
        });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                message: 'Ya existe un ejemplar físico registrado con esa cota (call_number)',
                type: 'error'
            });
        }
        if (error.code === '23503') {
            return res.status(400).json({
                message: 'El edition_id o container_id indicado no existe',
                type: 'error'
            });
        }
        return res.status(500).json({
            message: 'Error al registrar ejemplar físico',
            type: 'error',
            error: error.message
        });
    }
};

export const updatePhysicalCopyController = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (Number.isNaN(id) || id <= 0) {
            return res.status(400).json({ message: 'El ID debe ser un número válido', type: 'error' });
        }

        const validation = updatePhysicalCopySchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                message: 'Datos de actualización inválidos',
                type: 'error',
                errors: validation.error.issues.map((i) => i.message)
            });
        }

        const updatedCopy = await updatePhysicalCopy(id, validation.data);
        if (!updatedCopy) {
            return res.status(404).json({ message: 'Ejemplar físico no encontrado', type: 'error' });
        }

        return res.status(200).json({
            message: 'Ejemplar físico actualizado exitosamente',
            data: updatedCopy
        });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                message: 'Ya existe otro ejemplar físico con esa cota (call_number)',
                type: 'error'
            });
        }
        if (error.code === '23503') {
            return res.status(400).json({
                message: 'El edition_id o container_id indicado no existe',
                type: 'error'
            });
        }
        return res.status(500).json({
            message: 'Error al actualizar ejemplar físico',
            type: 'error',
            error: error.message
        });
    }
};

export const deletePhysicalCopyController = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (Number.isNaN(id) || id <= 0) {
            return res.status(400).json({ message: 'El ID debe ser un número válido', type: 'error' });
        }

        const deletedCopy = await deletePhysicalCopy(id);
        if (!deletedCopy) {
            return res.status(404).json({ message: 'Ejemplar físico no encontrado', type: 'error' });
        }

        return res.status(200).json({
            message: 'Ejemplar físico eliminado exitosamente',
            data: deletedCopy
        });
    } catch (error) {
        if (error.code === '23503') {
            return res.status(409).json({
                message: 'No se puede eliminar: este ejemplar físico posee historial de préstamos en sala',
                type: 'error'
            });
        }
        return res.status(500).json({
            message: 'Error al eliminar ejemplar físico',
            type: 'error',
            error: error.message
        });
    }
};
