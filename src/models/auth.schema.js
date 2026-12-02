import { z } from 'zod';

export const loginSchema = z.object({
    email: z
        .string({ required_error: 'El correo es obligatorio' })
        .email('El formato del correo no es válido'),
    password: z
        .string({ required_error: 'La contraseña es requerida' })
        .min(6, 'La contraseña debe tener al menos 6 caracteres')
});