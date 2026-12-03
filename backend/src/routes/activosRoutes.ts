import { Router } from 'express';
import * as activosController from '../controllers/activosController';
import { autenticar, autorizar } from '../middleware/authMiddleware';

const router = Router();

router.use(autenticar);

router.get('/', activosController.listar);
router.get('/:id', activosController.obtenerPorId);
router.post('/', autorizar('admin', 'analista'), activosController.crear);
router.put('/:id', autorizar('admin', 'analista'), activosController.actualizar);
router.delete('/:id', autorizar('admin'), activosController.eliminar);

export default router;
