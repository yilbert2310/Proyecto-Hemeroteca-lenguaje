import { prisma } from '../config/prisma.js';

const EDITION_BASE_SELECT = {
    id: true,
    publication_id: true,
    cataloged_by: true,
    edition_number: true,
    publication_date: true,
    cover_thumbnail_url: true,
    page_count: true,
    is_special_edition: true,
    summary: true,
    created_at: true,
    updated_at: true
};

// Convierte fecha YYYY-MM-DD a Date UTC para columnas PostgreSQL @db.Date
const toUtcDate = (dateStr) => new Date(`${dateStr}T00:00:00.000Z`);

// GET buscador inteligente de ediciones (?topic= y ?year= opcionales)
export const getAllEditions = async ({ topic, year } = {}) => {
    const where = {};

    if (typeof topic === 'string' && topic.trim()) {
        const term = topic.trim();
        where.OR = [
            { summary: { contains: term, mode: 'insensitive' } },
            { publications: { name: { contains: term, mode: 'insensitive' } } },
            { headlines: { some: { title: { contains: term, mode: 'insensitive' } } } }
        ];
    }

    if (year) {
        where.publication_date = {
            gte: new Date(Date.UTC(year, 0, 1)),
            lt: new Date(Date.UTC(year + 1, 0, 1))
        };
    }

    const editions = await prisma.editions.findMany({
        where,
        select: {
            ...EDITION_BASE_SELECT,
            publications: { select: { name: true, issn: true, type: true } },
            users: { select: { first_name: true, last_name: true } }
        },
        orderBy: [{ publication_date: 'desc' }, { id: 'desc' }]
    });

    return editions.map(({ publications, users, ...e }) => ({
        id: e.id,
        publication_id: e.publication_id,
        publication_name: publications.name,
        publication_issn: publications.issn,
        publication_type: publications.type,
        edition_number: e.edition_number,
        publication_date: e.publication_date,
        cover_thumbnail_url: e.cover_thumbnail_url,
        page_count: e.page_count,
        is_special_edition: e.is_special_edition,
        summary: e.summary,
        cataloged_by: e.cataloged_by,
        cataloger_name: `${users.first_name} ${users.last_name}`,
        created_at: e.created_at,
        updated_at: e.updated_at
    }));
};

// GET detalle completo de una edición: publicación, titulares y ejemplares físicos
export const getEditionById = async (id) => {
    const edition = await prisma.editions.findUnique({
        where: { id: Number(id) },
        select: {
            ...EDITION_BASE_SELECT,
            publications: {
                select: {
                    issn: true,
                    name: true,
                    publisher_name: true,
                    origin_city: true,
                    type: true,
                    periodicity: true
                }
            },
            users: { select: { first_name: true, last_name: true } },
            headlines: {
                select: {
                    id: true,
                    edition_id: true,
                    category_id: true,
                    title: true,
                    subtitle: true,
                    section_name: true,
                    page_number: true,
                    author: true,
                    created_at: true,
                    updated_at: true,
                    categories: { select: { name: true } }
                },
                orderBy: [{ page_number: 'asc' }, { id: 'asc' }]
            },
            physical_copies: {
                select: {
                    id: true,
                    edition_id: true,
                    container_id: true,
                    call_number: true,
                    copy_number: true,
                    conservation_status: true,
                    availability_status: true,
                    is_complete: true,
                    physical_notes: true,
                    created_at: true,
                    updated_at: true,
                    containers: {
                        select: {
                            code: true,
                            shelf_level: true,
                            type: true,
                            shelves: { select: { code: true, room_name: true, aisle: true } }
                        }
                    }
                },
                orderBy: [{ copy_number: 'asc' }, { id: 'asc' }]
            }
        }
    });

    if (!edition) return null;

    const { publications, users, headlines, physical_copies, ...base } = edition;

    return {
        ...base,
        publication_issn: publications.issn,
        publication_name: publications.name,
        publisher_name: publications.publisher_name,
        origin_city: publications.origin_city,
        publication_type: publications.type,
        publication_periodicity: publications.periodicity,
        cataloger_name: `${users.first_name} ${users.last_name}`,
        headlines: headlines.map(({ categories, ...h }) => ({
            ...h,
            category_name: categories?.name ?? null
        })),
        physical_copies: physical_copies.map(({ containers, ...pc }) => ({
            ...pc,
            container_code: containers.code,
            shelf_level: containers.shelf_level,
            container_type: containers.type,
            shelf_code: containers.shelves.code,
            room_name: containers.shelves.room_name,
            aisle: containers.shelves.aisle
        }))
    };
};

// POST crear nueva edición usando el ID del trabajador autenticado (cataloged_by)
export const createEdition = async (data, catalogedBy) => {
    return await prisma.editions.create({
        data: {
            publication_id: data.publication_id,
            cataloged_by: Number(catalogedBy),
            edition_number: data.edition_number,
            publication_date: toUtcDate(data.publication_date),
            cover_thumbnail_url: data.cover_thumbnail_url,
            page_count: data.page_count,
            is_special_edition: data.is_special_edition,
            summary: data.summary ?? null
        },
        select: EDITION_BASE_SELECT
    });
};

// PUT actualización parcial de una edición
export const updateEdition = async (id, data) => {
    try {
        return await prisma.editions.update({
            where: { id: Number(id) },
            data: {
                ...(data.publication_id !== undefined && { publication_id: data.publication_id }),
                ...(data.edition_number !== undefined && { edition_number: data.edition_number }),
                ...(data.publication_date !== undefined && { publication_date: toUtcDate(data.publication_date) }),
                ...(data.cover_thumbnail_url !== undefined && { cover_thumbnail_url: data.cover_thumbnail_url }),
                ...(data.page_count !== undefined && { page_count: data.page_count }),
                ...(data.is_special_edition !== undefined && { is_special_edition: data.is_special_edition }),
                ...(data.summary !== undefined && { summary: data.summary }),
                updated_at: new Date()
            },
            select: EDITION_BASE_SELECT
        });
    } catch (error) {
        if (error?.code === 'P2025') return null;
        throw error;
    }
};

// DELETE eliminar edición por ID
export const deleteEdition = async (id) => {
    try {
        return await prisma.editions.delete({
            where: { id: Number(id) },
            select: EDITION_BASE_SELECT
        });
    } catch (error) {
        if (error?.code === 'P2025') return null;
        throw error;
    }
};
