import { z } from 'zod';

// Enums exactos definidos en Neon PostgreSQL para ejemplares físicos
const conservationEnum = z.enum(['optimal', 'good', 'fragile', 'critical'], {
    errorMap: () => ({ message: 'Estado de conservación inválido (optimal, good, fragile, critical)' })
});

const availabilityEnum = z.enum(['available', 'reserved', 'in_room', 'in_restoration', 'retired'], {
    errorMap: () => ({ message: 'Estado de disponibilidad inválido (available, reserved, in_room, in_restoration, retired)' })
});

export const createPhysicalCopySchema = z.object({
    edition_id: z
        .number({ required_error: 'El edition_id es obligatorio' })
        .int()
        .positive('El edition_id debe ser un número entero positivo'),
    container_id: z
        .number({ required_error: 'El container_id es obligatorio' })
        .int()
        .positive('El container_id debe ser un número entero positivo'),
    call_number: z
        .string({ required_error: 'La cota topográfica (call_number) es obligatoria' })
        .min(2, 'La cota topográfica debe tener al menos 2 caracteres'),
    copy_number: z.number().int().positive('El número de copia debe ser entero positivo').optional().default(1),
    conservation_status: conservationEnum.optional().default('optimal'),
    availability_status: availabilityEnum.optional().default('available'),
    is_complete: z.boolean().optional().default(true),
    physical_notes: z.string().nullable().optional()
});

export const updatePhysicalCopySchema = z.object({
    edition_id: z.number().int().positive('El edition_id debe ser un entero positivo').optional(),
    container_id: z.number().int().positive('El container_id debe ser un entero positivo').optional(),
    call_number: z.string().min(2, 'La cota topográfica debe tener al menos 2 caracteres').optional(),
    copy_number: z.number().int().positive('El número de copia debe ser entero positivo').optional(),
    conservation_status: conservationEnum.optional(),
    availability_status: availabilityEnum.optional(),
    is_complete: z.boolean().optional(),
    physical_notes: z.string().nullable().optional()
});
