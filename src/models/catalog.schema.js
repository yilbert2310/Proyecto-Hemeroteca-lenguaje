import { z } from 'zod';

// Esquema opcional de consulta para mantener homogeneidad de 4 capas en catálogos maestros
export const catalogQuerySchema = z.object({
    active_only: z.enum(['true', 'false']).optional()
});
