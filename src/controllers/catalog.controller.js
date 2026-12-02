import { getAllRoles, getActivePublications, getAllShelves } from '../services/catalog.service.js';
import { handlePrismaError } from '../utils/prismaError.utils.js';

export const getRolesController = async (req, res) => {
    try {
        const roles = await getAllRoles();
        return res.status(200).json({ total: roles.length, data: roles });
    } catch (error) {
        return handlePrismaError(error, res, { fallbackMessage: 'Error al listar el catálogo de roles' });
    }
};

export const getPublicationsController = async (req, res) => {
    try {
        const publications = await getActivePublications();
        return res.status(200).json({ total: publications.length, data: publications });
    } catch (error) {
        return handlePrismaError(error, res, { fallbackMessage: 'Error al listar publicaciones periódicas activas' });
    }
};

export const getShelvesController = async (req, res) => {
    try {
        const shelves = await getAllShelves();
        return res.status(200).json({ total: shelves.length, data: shelves });
    } catch (error) {
        return handlePrismaError(error, res, { fallbackMessage: 'Error al listar el catálogo de estantes' });
    }
};
