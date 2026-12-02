import { pool } from '../config/db.js';

// GET listar lectores con filtro opcional por cédula (?document_id=)
export const getAllReaders = async (documentId) => {
    const values = [];
    let whereClause = '';

    if (documentId) {
        values.push(`%${documentId.trim()}%`);
        whereClause = 'WHERE document_id ILIKE $1';
    }

    const query = `
    SELECT *
    FROM readers
    ${whereClause}
    ORDER BY id ASC;
  `;

    const result = await pool.query(query, values);
    return result.rows;
};

// POST registrar un nuevo lector externo (investigador, estudiante, periodista, etc.)
export const createReader = async (data) => {
    const query = `
    INSERT INTO readers (
      document_id, first_name, last_name, phone, email, category, institution, status
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING *;
  `;

    const values = [
        data.document_id,
        data.first_name,
        data.last_name,
        data.phone ?? null,
        data.email ?? null,
        data.category,
        data.institution ?? null,
        data.status
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
};

// PUT actualizar datos o estado (active / suspended) de un lector con COALESCE
export const updateReader = async (id, data) => {
    const query = `
    UPDATE readers
    SET
      document_id = COALESCE($1, document_id),
      first_name  = COALESCE($2, first_name),
      last_name   = COALESCE($3, last_name),
      phone       = COALESCE($4, phone),
      email       = COALESCE($5, email),
      category    = COALESCE($6, category),
      institution = COALESCE($7, institution),
      status      = COALESCE($8, status),
      updated_at  = NOW()
    WHERE id = $9
    RETURNING *;
  `;

    const values = [
        data.document_id ?? null,
        data.first_name ?? null,
        data.last_name ?? null,
        data.phone ?? null,
        data.email ?? null,
        data.category ?? null,
        data.institution ?? null,
        data.status ?? null,
        id
    ];

    const result = await pool.query(query, values);
    return result.rows[0] || null;
};
