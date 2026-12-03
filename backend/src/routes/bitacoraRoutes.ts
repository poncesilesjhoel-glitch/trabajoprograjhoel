import { Router } from 'express';
import * as bitacoraController from '../controllers/bitacoraController';
import { autenticar, autorizar } from '../middleware/authMiddleware';

const router = Router();

router.get('/', autenticar, autorizar('admin'), bitacoraController.listar);

export default router;
