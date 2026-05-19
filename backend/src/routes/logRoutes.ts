import { Router } from 'express';
import { LogController } from '../controllers/LogController';

const router = Router();

router.get('/', LogController.index);
router.patch('/:id/resolve', LogController.resolve);

export default router;
