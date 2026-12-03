import { Router } from 'express';
import * as decisionesController from '../controllers/decisionesController';
import { autenticar, autorizar } from '../middleware/authMiddleware';

const router = Router();

router.use(autenticar);

router.get('/', decisionesController.listar);
router.get('/incidente/:incidenteId', decisionesController.listarPorIncidente);
router.post('/', autorizar('admin', 'analista'), decisionesController.crear);

export default router;
