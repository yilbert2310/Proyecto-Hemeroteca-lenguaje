import { randomInt } from 'crypto';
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

// 4. Genera una contraseña temporal criptográficamente segura y legible
export const generateTemporaryPassword = (length = 10) => {
    const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    const lower = 'abcdefghijkmnopqrstuvwxyz';
    const digits = '23456789';
    const symbols = '#@+!';
    const allChars = upper + lower + digits + symbols;
    const targetLength = Math.max(length, 4);

    // Garantiza al menos 1 mayúscula, 1 minúscula, 1 número y 1 símbolo seguro
    const chars = [
        upper[randomInt(0, upper.length)],
        lower[randomInt(0, lower.length)],
        digits[randomInt(0, digits.length)],
        symbols[randomInt(0, symbols.length)]
    ];

    for (let i = chars.length; i < targetLength; i += 1) {
        chars.push(allChars[randomInt(0, allChars.length)]);
    }

    // Mezcla Fisher-Yates usando randomInt
    for (let i = chars.length - 1; i > 0; i -= 1) {
        const j = randomInt(0, i + 1);
        [chars[i], chars[j]] = [chars[j], chars[i]];
    }

    return chars.join('');
};