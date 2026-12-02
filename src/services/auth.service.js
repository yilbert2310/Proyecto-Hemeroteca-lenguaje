import { pool } from '../config/db.js';
import { comparePassword, generateToken } from '../utils/auth.utils.js';

export const authenticateUser = async (email, password) => {
    // 1. Buscamos al usuario y el nombre de su rol usando $1 (evita Inyección SQL)
    const query = `
    SELECT 
      u.id, u.first_name, u.last_name, u.email, 
      u.password_hash, u.status, r.name AS role
    FROM users u
    INNER JOIN roles r ON u.role_id = r.id
    WHERE u.email = $1;
  `;

    const result = await pool.query(query, [email]);
    const user = result.rows[0];

    // 2. Si el correo no existe, devolvemos null (sin decirle al atacante qué falló)
    if (!user) return null;

    // 3. Verificamos que el empleado no esté suspendido o inactivo
    if (user.status !== 'active') {
        const error = new Error('Tu cuenta se encuentra inactiva o suspendida');
        error.statusCode = 403;
        throw error;
    }

    // 4. Comparamos la clave enviada con el hash de Bcrypt en Neon
    const isPasswordValid = await comparePassword(password, user.password_hash);
    if (!isPasswordValid) return null;

    // 5. Registramos la fecha y hora exacta de entrada en Neon
    await pool.query(
        'UPDATE users SET last_login = NOW(), updated_at = NOW() WHERE id = $1;',
        [user.id]
    );

    // 6. Fabricamos el Token JWT con su ID, correo y rol
    const token = generateToken({
        id: user.id,
        email: user.email,
        role: user.role
    });

    // Devolvemos datos útiles para el cliente (NUNCA devolvemos password_hash)
    return {
        user: {
            id: user.id,
            first_name: user.first_name,
            last_name: user.last_name,
            email: user.email,
            role: user.role
        },
        token
    };
};