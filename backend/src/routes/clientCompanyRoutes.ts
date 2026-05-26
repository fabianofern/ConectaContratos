import { Router } from 'express';
import { ClientCompanyController } from '../controllers/ClientCompanyController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();
const controller = new ClientCompanyController();

router.use(authMiddleware);

router.get('/export', controller.exportCsv.bind(controller));

router.post('/', controller.create.bind(controller));
router.get('/', controller.list.bind(controller));
router.get('/:id', controller.getById.bind(controller));
router.put('/:id', controller.update.bind(controller));
router.patch('/:id/status', controller.updateStatus.bind(controller));
router.delete('/:id', controller.softDelete.bind(controller));

router.get('/:id/opportunities', controller.getOpportunities.bind(controller));
router.get('/:id/stats', controller.getStats.bind(controller));

export default router;
