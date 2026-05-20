import { Router } from 'express';
import { OpportunityController } from '../controllers/OpportunityController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();
const controller = new OpportunityController();

router.use(authMiddleware);

router.post('/', controller.create.bind(controller));
router.get('/', controller.list.bind(controller));
router.get('/export', controller.exportCsv.bind(controller));
router.get('/dashboard/stats', controller.getDashboardStats.bind(controller));
router.get('/dashboard/pipeline', controller.getDashboardPipeline.bind(controller));
router.get('/dashboard/reminders', controller.getDashboardReminders.bind(controller));
router.get('/check/:contractId', controller.check.bind(controller));
router.get('/:id', controller.get.bind(controller));
router.put('/:id', controller.update.bind(controller));
router.patch('/:id/status', controller.updateStatus.bind(controller));
router.delete('/:id', controller.delete.bind(controller));

export default router;
