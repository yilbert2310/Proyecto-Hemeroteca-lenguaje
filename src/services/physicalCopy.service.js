import { pool } from '../config/db.js';

// GET inventario topográfico completo (cota, diario, sala, estante, nivel, caja, conservación y disponibilidad)
export const getAllPhysicalCopies = async () => {
    const query = `
    SELECT
      pc.id,
      pc.call_number,
      pc.copy_number,
      pc.edition_id,
      e.edition_number,
      e.publication_date,
      p.id AS publication_id,
      p.name AS publication_name,
      s.id AS shelf_id,
      s.room_name,
      s.aisle,
      s.code AS shelf_code,
      s.is_climate_controlled,
      c.id AS container_id,
      c.shelf_level,
      c.code AS container_code,
      c.type AS container_type,
      c.date_range_label,
      pc.conservation_status,
      pc.availability_status,
      pc.is_complete,
      pc.physical_notes,
      pc.created_at,
      pc.updated_at
    FROM physical_copies pc
    INNER JOIN editions e ON pc.edition_id = e.id
    INNER JOIN publications p ON e.publication_id = p.id
    INNER JOIN containers c ON pc.container_id = c.id
    INNER JOIN shelves s ON c.shelf_id = s.id
    ORDER BY pc.id ASC;
  `;

    const result = await pool.query(query);
    return result.rows;
};

// POST registrar un nuevo ejemplar físico en su contenedor
export const createPhysicalCopy = async (data) => {
    const query = `
    INSERT INTO physical_copies (
      edition_id, container_id, call_number, copy_number,
      conservation_status, availability_status, is_complete, physical_notes
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING *;
  `;

    const values = [
        data.edition_id,
        data.container_id,
        data.call_number,
        data.copy_number,
        data.conservation_status,
        data.availability_status,
        data.is_complete,
        data.physical_notes ?? null
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
};

// PUT reubicar contenedor o actualizar estado físico/disponibilidad con COALESCE
export const updatePhysicalCopy = async (id, data) => {
    const query = `
    UPDATE physical_copies
    SET
      edition_id          = COALESCE($1, edition_id),
      container_id        = COALESCE($2, container_id),
      call_number         = COALESCE($3, call_number),
      copy_number         = COALESCE($4, copy_number),
      conservation_status = COALESCE($5, conservation_status),
      availability_status = COALESCE($6, availability_status),
      is_complete         = COALESCE($7, is_complete),
      physical_notes      = COALESCE($8, physical_notes),
      updated_at          = NOW()
    WHERE id = $9
    RETURNING *;
  `;

    const values = [
        data.edition_id ?? null,
        data.container_id ?? null,
        data.call_number ?? null,
        data.copy_number ?? null,
        data.conservation_status ?? null,
        data.availability_status ?? null,
        data.is_complete ?? null,
        data.physical_notes ?? null,
        id
    ];

    const result = await pool.query(query, values);
    return result.rows[0] || null;
};

// DELETE eliminar ejemplar físico por ID
export const deletePhysicalCopy = async (id) => {
    const query = `
    DELETE FROM physical_copies
    WHERE id = $1
    RETURNING *;
  `;
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
};
