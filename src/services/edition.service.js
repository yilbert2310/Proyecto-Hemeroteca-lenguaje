import { pool } from '../config/db.js';

// GET buscador inteligente de ediciones (?topic= y ?year= opcionales)
export const getAllEditions = async ({ topic, year } = {}) => {
    const values = [];
    const conditions = [];

    // Filtro por palabra clave en resumen de edición, título de titular o nombre del periódico
    if (topic) {
        values.push(`%${topic.trim()}%`);
        const idx = values.length;
        conditions.push(`(e.summary ILIKE $${idx} OR h.title ILIKE $${idx} OR p.name ILIKE $${idx})`);
    }

    // Filtro por año exacto extraído de publication_date
    if (year) {
        values.push(year);
        const idx = values.length;
        conditions.push(`EXTRACT(YEAR FROM e.publication_date) = $${idx}`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const query = `
    SELECT DISTINCT
      e.id,
      e.publication_id,
      p.name AS publication_name,
      p.issn AS publication_issn,
      p.type AS publication_type,
      e.edition_number,
      e.publication_date,
      e.cover_thumbnail_url,
      e.page_count,
      e.is_special_edition,
      e.summary,
      e.cataloged_by,
      CONCAT(u.first_name, ' ', u.last_name) AS cataloger_name,
      e.created_at,
      e.updated_at
    FROM editions e
    INNER JOIN publications p ON e.publication_id = p.id
    INNER JOIN users u ON e.cataloged_by = u.id
    LEFT JOIN headlines h ON h.edition_id = e.id
    ${whereClause}
    ORDER BY e.publication_date DESC, e.id DESC;
  `;

    const result = await pool.query(query, values);
    return result.rows;
};

// GET detalle completo de una edición: datos de publicación, titulares y ejemplares físicos
export const getEditionById = async (id) => {
    const editionQuery = `
    SELECT
      e.*,
      p.issn AS publication_issn,
      p.name AS publication_name,
      p.publisher_name,
      p.origin_city,
      p.type AS publication_type,
      p.periodicity AS publication_periodicity,
      CONCAT(u.first_name, ' ', u.last_name) AS cataloger_name
    FROM editions e
    INNER JOIN publications p ON e.publication_id = p.id
    INNER JOIN users u ON e.cataloged_by = u.id
    WHERE e.id = $1;
  `;

    const editionResult = await pool.query(editionQuery, [id]);
    const edition = editionResult.rows[0];
    if (!edition) return null;

    // Consultamos sus titulares asociados junto al nombre de su categoría
    const headlinesQuery = `
    SELECT
      h.id, h.edition_id, h.category_id, c.name AS category_name,
      h.title, h.subtitle, h.section_name, h.page_number, h.author,
      h.created_at, h.updated_at
    FROM headlines h
    LEFT JOIN categories c ON h.category_id = c.id
    WHERE h.edition_id = $1
    ORDER BY h.page_number ASC, h.id ASC;
  `;

    // Consultamos sus ejemplares físicos junto con su contenedor y estante
    const copiesQuery = `
    SELECT
      pc.id, pc.edition_id, pc.container_id, pc.call_number, pc.copy_number,
      pc.conservation_status, pc.availability_status, pc.is_complete, pc.physical_notes,
      ct.code AS container_code, ct.shelf_level, ct.type AS container_type,
      s.code AS shelf_code, s.room_name, s.aisle,
      pc.created_at, pc.updated_at
    FROM physical_copies pc
    INNER JOIN containers ct ON pc.container_id = ct.id
    INNER JOIN shelves s ON ct.shelf_id = s.id
    WHERE pc.edition_id = $1
    ORDER BY pc.copy_number ASC, pc.id ASC;
  `;

    const [headlinesResult, copiesResult] = await Promise.all([
        pool.query(headlinesQuery, [id]),
        pool.query(copiesQuery, [id])
    ]);

    return {
        ...edition,
        headlines: headlinesResult.rows,
        physical_copies: copiesResult.rows
    };
};

// POST crear nueva edición usando el ID del trabajador autenticado (cataloged_by)
export const createEdition = async (data, catalogedBy) => {
    const query = `
    INSERT INTO editions (
      publication_id, cataloged_by, edition_number, publication_date,
      cover_thumbnail_url, page_count, is_special_edition, summary
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING *;
  `;

    const values = [
        data.publication_id,
        catalogedBy,
        data.edition_number,
        data.publication_date,
        data.cover_thumbnail_url,
        data.page_count,
        data.is_special_edition,
        data.summary ?? null
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
};

// PUT actualización parcial de una edición con COALESCE
export const updateEdition = async (id, data) => {
    const query = `
    UPDATE editions
    SET
      publication_id      = COALESCE($1, publication_id),
      edition_number      = COALESCE($2, edition_number),
      publication_date    = COALESCE($3, publication_date),
      cover_thumbnail_url = COALESCE($4, cover_thumbnail_url),
      page_count          = COALESCE($5, page_count),
      is_special_edition  = COALESCE($6, is_special_edition),
      summary             = COALESCE($7, summary),
      updated_at          = NOW()
    WHERE id = $8
    RETURNING *;
  `;

    const values = [
        data.publication_id ?? null,
        data.edition_number ?? null,
        data.publication_date ?? null,
        data.cover_thumbnail_url ?? null,
        data.page_count ?? null,
        data.is_special_edition ?? null,
        data.summary ?? null,
        id
    ];

    const result = await pool.query(query, values);
    return result.rows[0] || null;
};

// DELETE eliminar edición por ID
export const deleteEdition = async (id) => {
    const query = `
    DELETE FROM editions
    WHERE id = $1
    RETURNING *;
  `;
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
};
