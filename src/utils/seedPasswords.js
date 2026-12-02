import { pool } from '../config/db.js';
import { hashPassword } from './auth.utils.js';

const encryptInitialUsers = async () => {
    try {
        // Clave real que usaremos para entrar con los 4 trabajadores en las pruebas
        const encrypted = await hashPassword('Hemeroteca123+');

        const result = await pool.query(
            `UPDATE users 
       SET password_hash = $1, updated_at = NOW() 
       WHERE password_hash = 'PENDIENTE_BCRYPT' 
       RETURNING id, first_name, email, password_hash;`,
            [encrypted]
        );

        console.log('Usuarios encriptados en Neon:', result.rows);
    } catch (error) {
        console.error('Error encriptando usuarios:', error.message);
    } finally {
        await pool.end();
    }
};

encryptInitialUsers();