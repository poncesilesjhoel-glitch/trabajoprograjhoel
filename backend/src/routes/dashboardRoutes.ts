import { Router } from 'express';
import * as incidentesController from '../controllers/incidentesController';
import { autenticar } from '../middleware/authMiddleware';

const router = Router();

router.get('/', autenticar, incidentesController.estadisticas);

export default router;