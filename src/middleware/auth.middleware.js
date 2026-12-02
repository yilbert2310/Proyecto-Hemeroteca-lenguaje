import jwt from 'jsonwebtoken';

// Guardia 1: Verifica que el cliente envíe un Token JWT válido (Autenticación)
export const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    // Verificamos que exista la cabecera "Authorization: Bearer <token>"
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            message: 'Acceso denegado: debes proporcionar un token de autorización',
            type: 'error'
        });
    }

    // Extraemos solo el código del token (quitando la palabra "Bearer ")
    const token = authHeader.split(' ')[1];

    try {
        // Validamos la firma del token usando nuestra clave secreta del .env
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Guardamos los datos del trabajador ({ id, email, role }) dentro de req.user
        // para que los siguientes guardias y controladores sepan quién hace la petición
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({
            message: 'Token inválido o expirado',
            type: 'error'
        });
    }
};

// Guardia 2: Verifica si el rol del trabajador tiene permiso en esta ruta (Autorización)
export const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: `Acceso prohibido: el rol '${req.user?.role}' no tiene permiso para esta acción`,
                type: 'error'
            });
        }
        next();
    };
};