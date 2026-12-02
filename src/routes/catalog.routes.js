import { Router } from 'express';
import { verifyToken, authorizeRoles } from '../middleware/auth.middleware.js';
import {
    getRolesController,
    getPublicationsController,
    getShelvesController
} from '../controllers/catalog.controller.js';

const router = Router();

// Catálogos maestros montados bajo /api/v1
router.get('/roles', verifyToken, authorizeRoles('master', 'admin'), getRolesController);
router.get('/publications', getPublicationsController);
router.get('/shelves', verifyToken, getShelvesController);

export default router;
