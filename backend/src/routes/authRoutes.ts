import { Router } from 'express';
import * as authController from '../controllers/authController';
import { autenticar, autorizar } from '../middleware/authMiddleware';

const router = Router();

router.post('/login', authController.login);
router.get('/me', autenticar, authController.perfil);
router.post('/registro', autenticar, autorizar('admin'), authController.registrar);
router.post('/register', autenticar, autorizar('admin'), authController.registrar);
router.get('/usuarios', autenticar, autorizar('admin'), authController.listarUsuarios);

export default router;
