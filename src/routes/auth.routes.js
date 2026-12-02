import { Router } from 'express';
import { loginController } from '../controllers/auth.controller.js';

const router = Router();

// Endpoint final: POST /api/v1/auth/login
router.post('/login', loginController);

export default router;