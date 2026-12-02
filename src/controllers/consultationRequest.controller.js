import {
    createConsultationRequestSchema,
    updateConsultationRequestSchema,
    requestStatusEnum
} from '../models/consultationRequest.schema.js';
import {
    getAllConsultationRequests,
    createConsultationRequest,
    updateConsultationRequest,
    deleteConsultationRequest
} from '../services/consultationRequest.service.js';
import { handlePrismaError } from '../utils/prismaError.utils.js';

export const getConsultationRequestsController = async (req, res) => {
    try {
        const { status } = req.query;

        if (status !== undefined && status !== '') {
            const statusCheck = requestStatusEnum.safeParse(status);
            if (!statusCheck.success) {
                return res.status(400).json({
                    message: 'Filtro status inválido (pending, approved, in_room, completed, cancelled)',
                    type: 'error'
                });
            }
        }

        const requests = await getAllConsultationRequests(status || undefined);
        return res.status(200).json({ total: requests.length, data: requests });
    } catch (error) {
        return handlePrismaError(error, res, { fallbackMessage: 'Error al listar solicitudes de consulta' });
    }
};

export const createConsultationRequestController = async (req, res) => {
    try {
        const validation = createConsultationRequestSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                message: 'Datos de solicitud inválidos',
                type: 'error',
                errors: validation.error.issues.map((i) => i.message)
            });
        }

        const newRequest = await createConsultationRequest(validation.data);
        return res.status(201).json({
            message: 'Solicitud de consulta creada exitosamente',
            data: newRequest
        });
    } catch (error) {
        return handlePrismaError(error, res, {
            uniqueMessage: 'Ya existe una solicitud con ese código de ticket (ticket_code)',
            fkMessage: 'El reader_id o attended_by indicado no existe',
            fkStatus: 400,
            fallbackMessage: 'Error al registrar la solicitud de consulta'
        });
    }
};

export const updateConsultationRequestController = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ message: 'El ID debe ser un número válido', type: 'error' });
        }

        const validation = updateConsultationRequestSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                message: 'Datos de actualización inválidos',
                type: 'error',
                errors: validation.error.issues.map((i) => i.message)
            });
        }

        // Guardamos automáticamente quién atendió la solicitud desde req.user.id
        const updatedRequest = await updateConsultationRequest(id, validation.data, req.user.id);
        if (!updatedRequest) {
            return res.status(404).json({ message: 'Solicitud de consulta no encontrada', type: 'error' });
        }

        return res.status(200).json({
            message: 'Solicitud de consulta actualizada exitosamente',
            data: updatedRequest
        });
    } catch (error) {
        return handlePrismaError(error, res, {
            uniqueMessage: 'Conflicto de datos únicos al actualizar solicitud',
            fkMessage: 'Referencia de usuario o lector inválida',
            fkStatus: 400,
            notFoundMessage: 'Solicitud de consulta no encontrada',
            fallbackMessage: 'Error al actualizar la solicitud de consulta'
        });
    }
};

export const deleteConsultationRequestController = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ message: 'El ID debe ser un número válido', type: 'error' });
        }

        const deletedRequest = await deleteConsultationRequest(id);
        if (!deletedRequest) {
            return res.status(404).json({ message: 'Solicitud de consulta no encontrada', type: 'error' });
        }

        return res.status(200).json({
            message: 'Solicitud de consulta eliminada exitosamente',
            data: deletedRequest
        });
    } catch (error) {
        return handlePrismaError(error, res, {
            fkMessage: 'No se puede eliminar: esta solicitud tiene ejemplares entregados asociados',
            fkStatus: 409,
            notFoundMessage: 'Solicitud de consulta no encontrada',
            fallbackMessage: 'Error al eliminar la solicitud de consulta'
        });
    }
};
