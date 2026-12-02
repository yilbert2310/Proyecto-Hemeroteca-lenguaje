import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// 1. Convierte una clave normal (ej. "Hemeroteca123+") en un hash irreversible
export const hashPassword = async (plainPassword) => {
    const saltRounds = 10; // Nivel de complejidad matemática del cifrado
    return await bcrypt.hash(plainPassword, saltRounds);
};

// 2. Compara la clave que escribió el usuario en el Login contra el hash guardado en Neon
export const comparePassword = async (plainPassword, hashedPassword) => {
    return await bcrypt.compare(plainPassword, hashedPassword);
};

// 3. Genera el "carnet digital" (Token JWT) firmado con nuestra clave secreta del .env
export const generateToken = (payload) => {
    return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '8h' });
};