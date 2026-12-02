import { Router } from 'express';
import { verifyToken, authorizeRoles } from '../middleware/auth.middleware.js';
import {
    getConsultationRequestsController,
    createConsultationRequestController,
    updateConsultationRequestController,
    deleteConsultationRequestController
} from '../controllers/consultationRequest.controller.js';

const router = Router();

// Listado interno para personal autenticado (?status= opcional)
router.get('/', verifyToken, getConsultationRequestsController);

// Ruta pública para crear solicitudes desde formulario web (web_form) o taquilla
router.post('/', createConsultationRequestController);

// Atención en sala (aprobar, pasar a in_room, completar o cancelar) por room_attendant, admin o master
router.put('/:id', verifyToken, authorizeRoles('master', 'admin', 'room_attendant'), updateConsultationRequestController);

// Eliminación exclusiva de master y admin
router.delete('/:id', verifyToken, authorizeRoles('master', 'admin'), deleteConsultationRequestController);

export default router;
