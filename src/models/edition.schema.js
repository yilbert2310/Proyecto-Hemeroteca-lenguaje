import { z } from 'zod';

// Esquema para registrar una nueva edición hemerográfica (cataloged_by se toma de req.user.id)
export const createEditionSchema = z.object({
    publication_id: z
        .number({ required_error: 'El publication_id es obligatorio' })
        .int()
        .positive('El publication_id debe ser un número entero positivo'),
    edition_number: z
        .string({ required_error: 'El número de edición es obligatorio' })
        .min(1, 'El número de edición no puede estar vacío'),
    publication_date: z
        .string({ required_error: 'La fecha de publicación es obligatoria' })
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'La fecha de publicación debe tener formato YYYY-MM-DD'),
    cover_thumbnail_url: z
        .string()
        .min(1, 'La URL o ruta de la portada no puede estar vacía')
        .optional()
        .default('sin-portada.jpg'),
    page_count: z
        .number({ required_error: 'El número de páginas es obligatorio' })
        .int()
        .positive('El número de páginas debe ser un entero positivo'),
    is_special_edition: z.boolean().optional().default(false),
    summary: z.string().nullable().optional()
});

// Esquema para actualización parcial (PUT con COALESCE)
export const updateEditionSchema = z.object({
    publication_id: z.number().int().positive('El publication_id debe ser un entero positivo').optional(),
    edition_number: z.string().min(1, 'El número de edición no puede estar vacío').optional(),
    publication_date: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'La fecha de publicación debe tener formato YYYY-MM-DD')
        .optional(),
    cover_thumbnail_url: z.string().min(1, 'La URL o ruta de la portada no puede estar vacía').optional(),
    page_count: z.number().int().positive('El número de páginas debe ser un entero positivo').optional(),
    is_special_edition: z.boolean().optional(),
    summary: z.string().nullable().optional()
});
