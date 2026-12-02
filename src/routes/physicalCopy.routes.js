import { Router } from 'express';
import { verifyToken, authorizeRoles } from '../middleware/auth.middleware.js';
import {
    getPhysicalCopiesController,
    createPhysicalCopyController,
    updatePhysicalCopyController,
    deletePhysicalCopyController
} from '../controllers/physicalCopy.controller.js';

const router = Router();

// Cualquier trabajador autenticado puede consultar la ubicación topográfica
router.get('/', verifyToken, getPhysicalCopiesController);

// Registro y reubicación/conservación exclusivos de master, admin y cataloger (room_attendant recibe 403)
router.post('/', verifyToken, authorizeRoles('master', 'admin', 'cataloger'), createPhysicalCopyController);
router.put('/:id', verifyToken, authorizeRoles('master', 'admin', 'cataloger'), updatePhysicalCopyController);

// Eliminación exclusiva de master y admin
router.delete('/:id', verifyToken, authorizeRoles('master', 'admin'), deletePhysicalCopyController);

export default router;
