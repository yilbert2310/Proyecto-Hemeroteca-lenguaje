import { Router } from 'express';
import { verifyToken } from '../middleware/auth.middleware.js';
import {
    loginController,
    profileController,
    recoverPasswordController
} from '../controllers/auth.controller.js';

const router = Router();

// Endpoint público: POST /api/v1/auth/login
router.post('/login', loginController);

// Endpoint público: POST /api/v1/auth/recover-password
router.post('/recover-password', recoverPasswordController);

// Endpoint protegido para cualquier trabajador autenticado: GET /api/v1/auth/profile
router.get('/profile', verifyToken, profileController);

export default router;
