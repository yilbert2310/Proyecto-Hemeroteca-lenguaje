import { z } from 'zod';

export const createUserSchema = z.object({
    role_id: z.number().int().positive('El role_id debe ser un número entero positivo'),
    document_id: z.string().min(5, 'La cédula es obligatoria (ej. V-12345678)'),
    first_name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
    last_name: z.string().min(2, 'El apellido debe tener al menos 2 caracteres'),
    gender: z.enum(['male', 'female']).optional().default('male'),
    email: z.string().email('El correo no tiene un formato válido'),
    password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
    phone: z.string().nullable().optional()
});

export const updateUserSchema = z.object({
    role_id: z.number().int().positive().optional(),
    first_name: z.string().min(2).optional(),
    last_name: z.string().min(2).optional(),
    gender: z.enum(['male', 'female']).optional(),
    phone: z.string().nullable().optional(),
    status: z.enum(['active', 'inactive', 'suspended', 'deleted']).optional()
});
