import { Router } from 'express';
import { verifyToken, authorizeRoles } from '../middleware/auth.middleware.js';
import {
    getEditionsController,
    getEditionByIdController,
    createEditionController,
    updateEditionController,
    deleteEditionController
} from '../controllers/edition.controller.js';

const router = Router();

// Consultas públicas del catálogo hemerográfico
router.get('/', getEditionsController);
router.get('/:id', getEditionByIdController);

// Gestión protegida para catalogadores, administradores y master
router.post('/', verifyToken, authorizeRoles('master', 'admin', 'cataloger'), createEditionController);
router.put('/:id', verifyToken, authorizeRoles('master', 'admin', 'cataloger'), updateEditionController);

// Eliminación restringida exclusivamente a master y admin
router.delete('/:id', verifyToken, authorizeRoles('master', 'admin'), deleteEditionController);

export default router;
