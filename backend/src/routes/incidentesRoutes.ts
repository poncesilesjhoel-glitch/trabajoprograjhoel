import { Router } from 'express';
import * as incidentesController from '../controllers/incidentesController';
import { autenticar, autorizar } from '../middleware/authMiddleware';

const router = Router();

router.use(autenticar);

router.get('/estadisticas', incidentesController.estadisticas);
router.get('/', incidentesController.listar);
router.get('/:id/recomendacion', incidentesController.recomendacion);
router.get('/:id', incidentesController.obtenerPorId);
router.post('/', autorizar('admin', 'analista'), incidentesController.crear);
router.put('/:id', autorizar('admin', 'analista'), incidentesController.actualizar);
router.patch('/:id/estado', autorizar('admin', 'analista'), incidentesController.cambiarEstado);
router.delete('/:id', autorizar('admin'), incidentesController.eliminar);

export default router;
