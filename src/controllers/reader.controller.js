import { createReaderSchema, updateReaderSchema } from '../models/reader.schema.js';
import { getAllReaders, createReader, updateReader } from '../services/reader.service.js';

export const getReadersController = async (req, res) => {
    try {
        const { document_id } = req.query;
        const readers = await getAllReaders(document_id);
        return res.status(200).json({ total: readers.length, data: readers });
    } catch (error) {
        return res.status(500).json({
            message: 'Error al listar lectores',
            type: 'error',
            error: error.message
        });
    }
};

export const createReaderController = async (req, res) => {
    try {
        const validation = createReaderSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                message: 'Datos de lector inválidos',
                type: 'error',
                errors: validation.error.issues.map((i) => i.message)
            });
        }

        const newReader = await createReader(validation.data);
        return res.status(201).json({
            message: 'Lector registrado exitosamente',
            data: newReader
        });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                message: 'Ya existe un lector registrado con esa cédula (document_id)',
                type: 'error'
            });
        }
        if (error.code === '23503') {
            return res.status(400).json({
                message: 'Referencia foránea inválida al registrar lector',
                type: 'error'
            });
        }
        return res.status(500).json({
            message: 'Error al registrar lector',
            type: 'error',
            error: error.message
        });
    }
};

export const updateReaderController = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (Number.isNaN(id) || id <= 0) {
            return res.status(400).json({ message: 'El ID debe ser un número válido', type: 'error' });
        }

        const validation = updateReaderSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                message: 'Datos de actualización inválidos',
                type: 'error',
                errors: validation.error.issues.map((i) => i.message)
            });
        }

        const updatedReader = await updateReader(id, validation.data);
        if (!updatedReader) {
            return res.status(404).json({ message: 'Lector no encontrado', type: 'error' });
        }

        return res.status(200).json({
            message: 'Datos del lector actualizados exitosamente',
            data: updatedReader
        });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                message: 'Ya existe otro lector registrado con esa cédula (document_id)',
                type: 'error'
            });
        }
        if (error.code === '23503') {
            return res.status(400).json({
                message: 'Referencia foránea inválida al actualizar lector',
                type: 'error'
            });
        }
        return res.status(500).json({
            message: 'Error al actualizar lector',
            type: 'error',
            error: error.message
        });
    }
};
