import { prisma } from '../config/prisma.js';

const PHYSICAL_COPY_BASE_SELECT = {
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
    updated_at: true
};

// GET inventario topográfico completo (cota, diario, sala, estante, nivel, caja y estado)
export const getAllPhysicalCopies = async () => {
    const copies = await prisma.physical_copies.findMany({
        select: {
            ...PHYSICAL_COPY_BASE_SELECT,
            editions: {
                select: {
                    edition_number: true,
                    publication_date: true,
                    publications: { select: { id: true, name: true } }
                }
            },
            containers: {
                select: {
                    id: true,
                    shelf_level: true,
                    code: true,
                    type: true,
                    date_range_label: true,
                    shelves: {
                        select: {
                            id: true,
                            room_name: true,
                            aisle: true,
                            code: true,
                            is_climate_controlled: true
                        }
                    }
                }
            }
        },
        orderBy: { id: 'asc' }
    });

    return copies.map(({ editions, containers, ...pc }) => ({
        id: pc.id,
        call_number: pc.call_number,
        copy_number: pc.copy_number,
        edition_id: pc.edition_id,
        edition_number: editions.edition_number,
        publication_date: editions.publication_date,
        publication_id: editions.publications.id,
        publication_name: editions.publications.name,
        shelf_id: containers.shelves.id,
        room_name: containers.shelves.room_name,
        aisle: containers.shelves.aisle,
        shelf_code: containers.shelves.code,
        is_climate_controlled: containers.shelves.is_climate_controlled,
        container_id: containers.id,
        shelf_level: containers.shelf_level,
        container_code: containers.code,
        container_type: containers.type,
        date_range_label: containers.date_range_label,
        conservation_status: pc.conservation_status,
        availability_status: pc.availability_status,
        is_complete: pc.is_complete,
        physical_notes: pc.physical_notes,
        created_at: pc.created_at,
        updated_at: pc.updated_at
    }));
};

// POST registrar un nuevo ejemplar físico en su contenedor
export const createPhysicalCopy = async (data) => {
    return await prisma.physical_copies.create({
        data: {
            edition_id: data.edition_id,
            container_id: data.container_id,
            call_number: data.call_number,
            copy_number: data.copy_number,
            conservation_status: data.conservation_status,
            availability_status: data.availability_status,
            is_complete: data.is_complete,
            physical_notes: data.physical_notes ?? null
        },
        select: PHYSICAL_COPY_BASE_SELECT
    });
};

// PUT reubicar contenedor o actualizar estado físico/disponibilidad
export const updatePhysicalCopy = async (id, data) => {
    try {
        return await prisma.physical_copies.update({
            where: { id: Number(id) },
            data: {
                ...(data.edition_id !== undefined && { edition_id: data.edition_id }),
                ...(data.container_id !== undefined && { container_id: data.container_id }),
                ...(data.call_number !== undefined && { call_number: data.call_number }),
                ...(data.copy_number !== undefined && { copy_number: data.copy_number }),
                ...(data.conservation_status !== undefined && { conservation_status: data.conservation_status }),
                ...(data.availability_status !== undefined && { availability_status: data.availability_status }),
                ...(data.is_complete !== undefined && { is_complete: data.is_complete }),
                ...(data.physical_notes !== undefined && { physical_notes: data.physical_notes }),
                updated_at: new Date()
            },
            select: PHYSICAL_COPY_BASE_SELECT
        });
    } catch (error) {
        if (error?.code === 'P2025') return null;
        throw error;
    }
};

// DELETE eliminar ejemplar físico por ID
export const deletePhysicalCopy = async (id) => {
    try {
        return await prisma.physical_copies.delete({
            where: { id: Number(id) },
            select: PHYSICAL_COPY_BASE_SELECT
        });
    } catch (error) {
        if (error?.code === 'P2025') return null;
        throw error;
    }
};
