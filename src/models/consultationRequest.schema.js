import { z } from 'zod';

export const requestOriginEnum = z.enum(['web_form', 'front_desk'], {
    errorMap: () => ({ message: 'El origen debe ser web_form o front_desk' })
});

export const timeSlotEnum = z.enum(['morning', 'afternoon', 'full_day'], {
    errorMap: () => ({ message: 'El turno (time_slot) debe ser morning, afternoon o full_day' })
});

export const requestStatusEnum = z.enum(['pending', 'approved', 'in_room', 'completed', 'cancelled'], {
    errorMap: () => ({ message: 'Estado inválido (pending, approved, in_room, completed, cancelled)' })
});

export const createConsultationRequestSchema = z.object({
    ticket_code: z.string().min(4, 'El código de ticket debe tener al menos 4 caracteres').optional(),
    reader_id: z
        .number({ required_error: 'El reader_id es obligatorio' })
        .int()
        .positive('El reader_id debe ser un número entero positivo'),
    attended_by: z.number().int().positive().nullable().optional(),
    origin: requestOriginEnum.optional().default('web_form'),
    scheduled_date: z
        .string({ required_error: 'La fecha programada (scheduled_date) es obligatoria' })
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'La fecha programada debe tener formato YYYY-MM-DD'),
    time_slot: timeSlotEnum.optional().default('morning'),
    search_topic: z
        .string({ required_error: 'El tema de búsqueda (search_topic) es obligatorio' })
        .min(3, 'El tema de búsqueda debe tener al menos 3 caracteres'),
    status: requestStatusEnum.optional().default('pending'),
    staff_notes: z.string().nullable().optional()
});

export const updateConsultationRequestSchema = z.object({
    scheduled_date: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'La fecha programada debe tener formato YYYY-MM-DD')
        .optional(),
    time_slot: timeSlotEnum.optional(),
    search_topic: z.string().min(3, 'El tema de búsqueda debe tener al menos 3 caracteres').optional(),
    status: requestStatusEnum.optional(),
    staff_notes: z.string().nullable().optional()
});
