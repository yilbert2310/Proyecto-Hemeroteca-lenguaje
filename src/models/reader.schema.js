import { z } from 'zod';

const readerCategoryEnum = z.enum(
    ['student', 'researcher', 'journalist', 'senior_citizen', 'general_public'],
    { errorMap: () => ({ message: 'Categoría de lector inválida' }) }
);

const readerStatusEnum = z.enum(['active', 'suspended'], {
    errorMap: () => ({ message: 'Estado de lector inválido (active o suspended)' })
});

export const createReaderSchema = z.object({
    document_id: z
        .string({ required_error: 'La cédula (document_id) es obligatoria' })
        .min(5, 'La cédula es obligatoria (ej. V-12345678)'),
    first_name: z
        .string({ required_error: 'El nombre es obligatorio' })
        .min(2, 'El nombre debe tener al menos 2 caracteres'),
    last_name: z
        .string({ required_error: 'El apellido es obligatorio' })
        .min(2, 'El apellido debe tener al menos 2 caracteres'),
    phone: z.string().nullable().optional(),
    email: z.preprocess(
        (val) => (val === '' ? null : val),
        z.string().email('El correo no tiene un formato válido').nullable().optional()
    ),
    category: readerCategoryEnum.optional().default('general_public'),
    institution: z.string().nullable().optional(),
    status: readerStatusEnum.optional().default('active')
});

export const updateReaderSchema = z.object({
    document_id: z.string().min(5, 'La cédula debe tener al menos 5 caracteres').optional(),
    first_name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres').optional(),
    last_name: z.string().min(2, 'El apellido debe tener al menos 2 caracteres').optional(),
    phone: z.string().nullable().optional(),
    email: z.preprocess(
        (val) => (val === '' ? null : val),
        z.string().email('El correo no tiene un formato válido').nullable().optional()
    ),
    category: readerCategoryEnum.optional(),
    institution: z.string().nullable().optional(),
    status: readerStatusEnum.optional()
});
