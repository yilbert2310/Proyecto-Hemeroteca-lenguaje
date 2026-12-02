import { prisma } from '../config/prisma.js';

// GET catálogo de roles del sistema
export const getAllRoles = async () => {
    return await prisma.roles.findMany({
        select: {
            id: true,
            name: true,
            description: true,
            is_active: true,
            created_at: true,
            updated_at: true
        },
        orderBy: { id: 'asc' }
    });
};

// GET catálogo público de publicaciones periódicas activas
export const getActivePublications = async () => {
    return await prisma.publications.findMany({
        where: { is_active: true },
        select: {
            id: true,
            issn: true,
            name: true,
            publisher_name: true,
            origin_city: true,
            type: true,
            periodicity: true,
            foundation_year: true,
            description: true,
            is_active: true,
            created_at: true,
            updated_at: true
        },
        orderBy: { name: 'asc' }
    });
};

// GET catálogo topográfico de estantes
export const getAllShelves = async () => {
    return await prisma.shelves.findMany({
        select: {
            id: true,
            code: true,
            room_name: true,
            aisle: true,
            levels_count: true,
            is_climate_controlled: true,
            is_active: true,
            created_at: true,
            updated_at: true
        },
        orderBy: { id: 'asc' }
    });
};
