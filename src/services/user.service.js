import { pool } from '../config/db.js';
import { hashPassword } from '../utils/auth.utils.js';

// GET todos los usuarios (con INNER JOIN para traer el nombre real del rol, nunca el password_hash)
export const getAllUsers = async () => {
    const query = `
    SELECT 
      u.id, u.document_id, u.first_name, u.last_name, u.gender,
      u.email, u.phone, u.status, u.last_login,
      r.name AS role, u.created_at
    FROM users u
    INNER JOIN roles r ON u.role_id = r.id
    ORDER BY u.id ASC;
  `;
    const result = await pool.query(query);
    return result.rows;
};

// GET un solo usuario por ID
export const getUserById = async (id) => {
    const query = `
    SELECT 
      u.id, u.document_id, u.first_name, u.last_name, u.gender,
      u.email, u.phone, u.status, u.last_login,
      r.name AS role, u.created_at
    FROM users u
    INNER JOIN roles r ON u.role_id = r.id
    WHERE u.id = $1;
  `;
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
};

// POST crear un nuevo trabajador (encriptando su clave automáticamente con Bcrypt)
export const createUser = async (data) => {
    const passwordHash = await hashPassword(data.password);

    const query = `
    INSERT INTO users (
      role_id, document_id, first_name, last_name, gender, email, password_hash, phone
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING id, role_id, document_id, first_name, last_name, gender, email, phone, status, created_at;
  `;

    const values = [
        data.role_id,
        data.document_id,
        data.first_name,
        data.last_name,
        data.gender,
        data.email,
        passwordHash,
        data.phone ?? null
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
};

// PUT actualizar campos de un usuario existente
export const updateUser = async (id, data) => {
    const query = `
    UPDATE users
    SET
      role_id    = COALESCE($1, role_id),
      first_name = COALESCE($2, first_name),
      last_name  = COALESCE($3, last_name),
      gender     = COALESCE($4, gender),
      phone      = COALESCE($5, phone),
      status     = COALESCE($6, status),
      updated_at = NOW()
    WHERE id = $7
    RETURNING id, role_id, document_id, first_name, last_name, gender, email, phone, status, updated_at;
  `;

    const values = [
        data.role_id ?? null,
        data.first_name ?? null,
        data.last_name ?? null,
        data.gender ?? null,
        data.phone ?? null,
        data.status ?? null,
        id
    ];

    const result = await pool.query(query, values);
    return result.rows[0] || null;
};

// DELETE eliminar un usuario por ID
export const deleteUser = async (id) => {
    const query = `
    DELETE FROM users
    WHERE id = $1
    RETURNING id, first_name, last_name, email;
  `;
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
};