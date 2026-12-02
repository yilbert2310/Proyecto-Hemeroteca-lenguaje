import { createEditionSchema, updateEditionSchema } from '../models/edition.schema.js';
import {
    getAllEditions,
    getEditionById,
    createEdition,
    updateEdition,
    deleteEdition
} from '../services/edition.service.js';

export const getEditionsController = async (req, res) => {
    try {
        const { topic, year } = req.query;

        let parsedYear;
        if (year !== undefined && year !== '') {
            parsedYear = Number(year);
            if (Number.isNaN(parsedYear) || !Number.isInteger(parsedYear)) {
                return res.status(400).json({
                    message: 'El parámetro year debe ser un año numérico válido',
                    type: 'error'
                });
            }
        }

        const editions = await getAllEditions({ topic, year: parsedYear });
        return res.status(200).json({ total: editions.length, data: editions });
    } catch (error) {
        return res.status(500).json({
            message: 'Error al buscar ediciones hemerográficas',
            type: 'error',
            error: error.message
        });
    }
};

export const getEditionByIdController = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (Number.isNaN(id) || id <= 0) {
            return res.status(400).json({ message: 'El ID debe ser un número válido', type: 'error' });
        }

        const edition = await getEditionById(id);
        if (!edition) {
            return res.status(404).json({ message: 'Edición no encontrada', type: 'error' });
        }

        return res.status(200).json({ data: edition });
    } catch (error) {
        return res.status(500).json({
            message: 'Error al obtener el detalle de la edición',
            type: 'error',
            error: error.message
        });
    }
};

export const createEditionController = async (req, res) => {
    try {
        const validation = createEditionSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                message: 'Datos de edición inválidos',
                type: 'error',
                errors: validation.error.issues.map((i) => i.message)
            });
        }

        // El catalogador se asigna automáticamente desde el Token JWT (req.user.id)
        const newEdition = await createEdition(validation.data, req.user.id);
        return res.status(201).json({
            message: 'Edición catalogada exitosamente',
            data: newEdition
        });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                message: 'Ya existe una edición registrada con esos datos únicos',
                type: 'error'
            });
        }
        if (error.code === '23503') {
            return res.status(400).json({
                message: 'El publication_id indicado no existe en el catálogo de publicaciones',
                type: 'error'
            });
        }
        return res.status(500).json({
            message: 'Error al registrar la edición',
            type: 'error',
            error: error.message
        });
    }
};

export const updateEditionController = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (Number.isNaN(id) || id <= 0) {
            return res.status(400).json({ message: 'El ID debe ser un número válido', type: 'error' });
        }

        const validation = updateEditionSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                message: 'Datos de actualización inválidos',
                type: 'error',
                errors: validation.error.issues.map((i) => i.message)
            });
        }

        const updatedEdition = await updateEdition(id, validation.data);
        if (!updatedEdition) {
            return res.status(404).json({ message: 'Edición no encontrada', type: 'error' });
        }

        return res.status(200).json({
            message: 'Edición actualizada exitosamente',
            data: updatedEdition
        });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                message: 'Conflicto: datos duplicados al actualizar la edición',
                type: 'error'
            });
        }
        if (error.code === '23503') {
            return res.status(400).json({
                message: 'El publication_id indicado no existe en el catálogo de publicaciones',
                type: 'error'
            });
        }
        return res.status(500).json({
            message: 'Error al actualizar la edición',
            type: 'error',
            error: error.message
        });
    }
};

export const deleteEditionController = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (Number.isNaN(id) || id <= 0) {
            return res.status(400).json({ message: 'El ID debe ser un número válido', type: 'error' });
        }

        const deletedEdition = await deleteEdition(id);
        if (!deletedEdition) {
            return res.status(404).json({ message: 'Edición no encontrada', type: 'error' });
        }

        return res.status(200).json({
            message: 'Edición eliminada exitosamente',
            data: deletedEdition
        });
    } catch (error) {
        if (error.code === '23503') {
            return res.status(409).json({
                message: 'No se puede eliminar: esta edición tiene titulares o ejemplares físicos asociados',
                type: 'error'
            });
        }
        return res.status(500).json({
            message: 'Error al eliminar la edición',
            type: 'error',
            error: error.message
        });
    }
};
