// Mapea errores de Prisma (P2002, P2003, P2025) y PostgreSQL (23505, 23503) a códigos HTTP REST
export const handlePrismaError = (error, res, {
    uniqueMessage = 'Conflicto: ya existe un registro con ese valor único',
    fkMessage = 'La referencia foránea indicada no existe',
    fkStatus = 400,
    notFoundMessage = 'Registro no encontrado',
    fallbackMessage = 'Error interno del servidor'
} = {}) => {
    if (error?.code === 'P2002' || error?.code === '23505') {
        return res.status(409).json({ message: uniqueMessage, type: 'error' });
    }
    if (error?.code === 'P2003' || error?.code === '23503') {
        return res.status(fkStatus).json({ message: fkMessage, type: 'error' });
    }
    if (error?.code === 'P2025') {
        return res.status(404).json({ message: notFoundMessage, type: 'error' });
    }
    return res.status(500).json({
        message: fallbackMessage,
        type: 'error',
        error: error.message
    });
};
