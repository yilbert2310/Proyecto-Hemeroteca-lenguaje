import { prisma } from '../config/prisma.js';

const READER_BASE_SELECT = {
    id: true,
    document_id: true,
    first_name: true,
    last_name: true,
    phone: true,
    email: true,
    category: true,
    institution: true,
    status: true,
    created_at: true,
    updated_at: true
};

// GET listar lectores con filtro opcional por cédula (?document_id=)
export const getAllReaders = async (documentId) => {
    const where = typeof documentId === 'string' && documentId.trim()
        ? { document_id: { contains: documentId.trim(), mode: 'insensitive' } }
        : {};

    return await prisma.readers.findMany({
        where,
        select: READER_BASE_SELECT,
        orderBy: { id: 'asc' }
    });
};

// POST registrar un nuevo lector externo
export const createReader = async (data) => {
    return await prisma.readers.create({
        data: {
            document_id: data.document_id,
            first_name: data.first_name,
            last_name: data.last_name,
            phone: data.phone ?? null,
            email: data.email ?? null,
            category: data.category,
            institution: data.institution ?? null,
            status: data.status
        },
        select: READER_BASE_SELECT
    });
};

// PUT actualizar datos o estado (active / suspended) de un lector
export const updateReader = async (id, data) => {
    try {
        return await prisma.readers.update({
            where: { id: Number(id) },
            data: {
                ...(data.document_id !== undefined && { document_id: data.document_id }),
                ...(data.first_name !== undefined && { first_name: data.first_name }),
                ...(data.last_name !== undefined && { last_name: data.last_name }),
                ...(data.phone !== undefined && { phone: data.phone }),
                ...(data.email !== undefined && { email: data.email }),
                ...(data.category !== undefined && { category: data.category }),
                ...(data.institution !== undefined && { institution: data.institution }),
                ...(data.status !== undefined && { status: data.status }),
                updated_at: new Date()
            },
            select: READER_BASE_SELECT
        });
    } catch (error) {
        if (error?.code === 'P2025') return null;
        throw error;
    }
};
