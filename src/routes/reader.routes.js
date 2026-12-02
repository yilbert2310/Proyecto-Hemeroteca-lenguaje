import { Router } from 'express';
import { verifyToken, authorizeRoles } from '../middleware/auth.middleware.js';
import {
    getReadersController,
    createReaderController,
    updateReaderController
} from '../controllers/reader.controller.js';

const router = Router();

// Cualquier trabajador autenticado puede buscar lectores en sala (?document_id=)
router.get('/', verifyToken, getReadersController);

// Registro y actualización permitidos a master, admin y encargado de sala (room_attendant)
router.post('/', verifyToken, authorizeRoles('master', 'admin', 'room_attendant'), createReaderController);
router.put('/:id', verifyToken, authorizeRoles('master', 'admin', 'room_attendant'), updateReaderController);

export default router;
