import { pool } from '../config/db.js';

// GET catálogo de roles del sistema
export const getAllRoles = async () => {
    const query = `
    SELECT id, name, description, is_active, created_at, updated_at
    FROM roles
    ORDER BY id ASC;
  `;
    const result = await pool.query(query);
    return result.rows;
};

// GET catálogo público de publicaciones periódicas activas
export const getActivePublications = async () => {
    const query = `
    SELECT
      id, issn, name, publisher_name, origin_city,
      type, periodicity, foundation_year, description,
      is_active, created_at, updated_at
    FROM publications
    WHERE is_active = true
    ORDER BY name ASC;
  `;
    const result = await pool.query(query);
    return result.rows;
};

// GET catálogo topográfico de estantes
export const getAllShelves = async () => {
    const query = `
    SELECT
      id, code, room_name, aisle, levels_count,
      is_climate_controlled, is_active, created_at, updated_at
    FROM shelves
    ORDER BY id ASC;
  `;
    const result = await pool.query(query);
    return result.rows;
};
