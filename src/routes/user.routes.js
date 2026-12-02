import { Router } from 'express';
import { verifyToken, authorizeRoles } from '../middleware/auth.middleware.js';
import {
    getUsersController,
    getUserByIdController,
    createUserController,
    updateUserController,
    deleteUserController
} from '../controllers/user.controller.js';

const router = Router();

// TODAS las rutas de /api/v1/users requieren Token válido y rol 'master' o 'admin'
router.use(verifyToken);
router.use(authorizeRoles('master', 'admin'));

router.get('/', getUsersController);         // GET    /api/v1/users
router.get('/:id', getUserByIdController);   // GET    /api/v1/users/1
router.post('/', createUserController);      // POST   /api/v1/users
router.put('/:id', updateUserController);    // PUT    /api/v1/users/5
router.delete('/:id', deleteUserController); // DELETE /api/v1/users/5

export default router;
