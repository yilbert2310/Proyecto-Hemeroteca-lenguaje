import { pool } from '../config/db.js';

// Genera un código único automático tipo REQ-2026-4821 cuando no se envía en el body
const generateTicketCode = () => {
    const year = new Date().getFullYear();
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    return `REQ-${year}-${randomDigits}`;
};

// GET listar solicitudes de consulta con INNER JOIN readers y LEFT JOIN users (?status= opcional)
export const getAllConsultationRequests = async (status) => {
    const values = [];
    let whereClause = '';

    if (status) {
        values.push(status);
        whereClause = 'WHERE cr.status = $1';
    }

    const query = `
    SELECT
      cr.id,
      cr.ticket_code,
      cr.reader_id,
      r.document_id AS reader_document_id,
      CONCAT(r.first_name, ' ', r.last_name) AS reader_name,
      r.category AS reader_category,
      cr.attended_by,
      CASE
        WHEN u.id IS NOT NULL THEN CONCAT(u.first_name, ' ', u.last_name)
        ELSE NULL
      END AS attended_by_name,
      cr.origin,
      cr.scheduled_date,
      cr.time_slot,
      cr.search_topic,
      cr.status,
      cr.staff_notes,
      cr.created_at,
      cr.updated_at
    FROM consultation_requests cr
    INNER JOIN readers r ON cr.reader_id = r.id
    LEFT JOIN users u ON cr.attended_by = u.id
    ${whereClause}
    ORDER BY cr.scheduled_date DESC, cr.id DESC;
  `;

    const result = await pool.query(query, values);
    return result.rows;
};

// POST crear solicitud de consulta desde web_form o taquilla (front_desk)
export const createConsultationRequest = async (data) => {
    const ticketCode = data.ticket_code || generateTicketCode();

    const query = `
    INSERT INTO consultation_requests (
      ticket_code, reader_id, attended_by, origin,
      scheduled_date, time_slot, search_topic, status, staff_notes
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING *;
  `;

    const values = [
        ticketCode,
        data.reader_id,
        data.attended_by ?? null,
        data.origin,
        data.scheduled_date,
        data.time_slot,
        data.search_topic,
        data.status,
        data.staff_notes ?? null
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
};

// PUT atender/actualizar solicitud registrando automáticamente attended_by = req.user.id
export const updateConsultationRequest = async (id, data, attendedByUserId) => {
    const query = `
    UPDATE consultation_requests
    SET
      attended_by    = $1,
      scheduled_date = COALESCE($2, scheduled_date),
      time_slot      = COALESCE($3, time_slot),
      search_topic   = COALESCE($4, search_topic),
      status         = COALESCE($5, status),
      staff_notes    = COALESCE($6, staff_notes),
      updated_at     = NOW()
    WHERE id = $7
    RETURNING *;
  `;

    const values = [
        attendedByUserId,
        data.scheduled_date ?? null,
        data.time_slot ?? null,
        data.search_topic ?? null,
        data.status ?? null,
        data.staff_notes ?? null,
        id
    ];

    const result = await pool.query(query, values);
    return result.rows[0] || null;
};

// DELETE eliminar solicitud de consulta por ID
export const deleteConsultationRequest = async (id) => {
    const query = `
    DELETE FROM consultation_requests
    WHERE id = $1
    RETURNING *;
  `;
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
};
