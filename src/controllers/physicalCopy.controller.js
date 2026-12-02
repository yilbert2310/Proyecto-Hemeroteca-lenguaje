import { createPhysicalCopySchema, updatePhysicalCopySchema } from '../models/physicalCopy.schema.js';
import {
    getAllPhysicalCopies,
    createPhysicalCopy,
    updatePhysicalCopy,
    deletePhysicalCopy
} from '../services/physicalCopy.service.js';
import { handlePrismaError } from '../utils/prismaError.utils.js';

export const getPhysicalCopiesController = async (req, res) => {
    try {
        const copies = await getAllPhysicalCopies();
        return res.status(200).json({ total: copies.length, data: copies });
    } catch (error) {
        return handlePrismaError(error, res, { fallbackMessage: 'Error al listar ejemplares físicos' });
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
        return handlePrismaError(error, res, {
            uniqueMessage: 'Ya existe un ejemplar físico registrado con esa cota (call_number) o número de copia',
            fkMessage: 'El edition_id o container_id indicado no existe',
            fkStatus: 400,
            fallbackMessage: 'Error al registrar ejemplar físico'
        });
    }
};

export const updatePhysicalCopyController = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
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
        return handlePrismaError(error, res, {
            uniqueMessage: 'Ya existe otro ejemplar físico con esa cota (call_number) o número de copia',
            fkMessage: 'El edition_id o container_id indicado no existe',
            fkStatus: 400,
            notFoundMessage: 'Ejemplar físico no encontrado',
            fallbackMessage: 'Error al actualizar ejemplar físico'
        });
    }
};

export const deletePhysicalCopyController = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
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
        return handlePrismaError(error, res, {
            fkMessage: 'No se puede eliminar: este ejemplar físico posee historial de préstamos en sala',
            fkStatus: 409,
            notFoundMessage: 'Ejemplar físico no encontrado',
            fallbackMessage: 'Error al eliminar ejemplar físico'
        });
    }
};
