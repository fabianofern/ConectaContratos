import { Router } from 'express';
import { ReminderController } from '../controllers/ReminderController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router({ mergeParams: true });
const controller = new ReminderController();

router.use(authMiddleware);

// These routes can be used globally or nested
router.post('/', controller.create.bind(controller));
router.get('/', controller.list.bind(controller));
router.patch('/:id/complete', controller.complete.bind(controller));
router.delete('/:id', controller.delete.bind(controller));

export default router;
