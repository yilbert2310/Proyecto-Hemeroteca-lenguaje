import { prisma } from '../config/prisma.js';

const REQUEST_BASE_SELECT = {
    id: true,
    ticket_code: true,
    reader_id: true,
    attended_by: true,
    origin: true,
    scheduled_date: true,
    time_slot: true,
    search_topic: true,
    status: true,
    staff_notes: true,
    created_at: true,
    updated_at: true
};

// Genera código único tipo REQ-2026-4821 cuando no se envía en el body
const generateTicketCode = () => {
    const year = new Date().getFullYear();
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    return `REQ-${year}-${randomDigits}`;
};

const toUtcDate = (dateStr) => new Date(`${dateStr}T00:00:00.000Z`);

// GET listar solicitudes de consulta con datos del lector y trabajador que atendió (?status= opcional)
export const getAllConsultationRequests = async (status) => {
    const requests = await prisma.consultation_requests.findMany({
        where: status ? { status } : {},
        select: {
            ...REQUEST_BASE_SELECT,
            readers: {
                select: {
                    document_id: true,
                    first_name: true,
                    last_name: true,
                    category: true
                }
            },
            users: {
                select: {
                    id: true,
                    first_name: true,
                    last_name: true
                }
            }
        },
        orderBy: [{ scheduled_date: 'desc' }, { id: 'desc' }]
    });

    return requests.map(({ readers, users, ...cr }) => ({
        id: cr.id,
        ticket_code: cr.ticket_code,
        reader_id: cr.reader_id,
        reader_document_id: readers.document_id,
        reader_name: `${readers.first_name} ${readers.last_name}`,
        reader_category: readers.category,
        attended_by: cr.attended_by,
        attended_by_name: users ? `${users.first_name} ${users.last_name}` : null,
        origin: cr.origin,
        scheduled_date: cr.scheduled_date,
        time_slot: cr.time_slot,
        search_topic: cr.search_topic,
        status: cr.status,
        staff_notes: cr.staff_notes,
        created_at: cr.created_at,
        updated_at: cr.updated_at
    }));
};

// POST crear solicitud de consulta desde web_form o taquilla (front_desk)
export const createConsultationRequest = async (data) => {
    const ticketCode = data.ticket_code || generateTicketCode();

    return await prisma.consultation_requests.create({
        data: {
            ticket_code: ticketCode,
            reader_id: data.reader_id,
            attended_by: data.attended_by ?? null,
            origin: data.origin,
            scheduled_date: toUtcDate(data.scheduled_date),
            time_slot: data.time_slot,
            search_topic: data.search_topic,
            status: data.status,
            staff_notes: data.staff_notes ?? null
        },
        select: REQUEST_BASE_SELECT
    });
};

// PUT atender/actualizar solicitud registrando automáticamente attended_by = req.user.id
export const updateConsultationRequest = async (id, data, attendedByUserId) => {
    try {
        return await prisma.consultation_requests.update({
            where: { id: Number(id) },
            data: {
                attended_by: Number(attendedByUserId),
                ...(data.scheduled_date !== undefined && { scheduled_date: toUtcDate(data.scheduled_date) }),
                ...(data.time_slot !== undefined && { time_slot: data.time_slot }),
                ...(data.search_topic !== undefined && { search_topic: data.search_topic }),
                ...(data.status !== undefined && { status: data.status }),
                ...(data.staff_notes !== undefined && { staff_notes: data.staff_notes }),
                updated_at: new Date()
            },
            select: REQUEST_BASE_SELECT
        });
    } catch (error) {
        if (error?.code === 'P2025') return null;
        throw error;
    }
};

// DELETE eliminar solicitud de consulta por ID
export const deleteConsultationRequest = async (id) => {
    try {
        return await prisma.consultation_requests.delete({
            where: { id: Number(id) },
            select: REQUEST_BASE_SELECT
        });
    } catch (error) {
        if (error?.code === 'P2025') return null;
        throw error;
    }
};
