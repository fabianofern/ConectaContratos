import { Router } from 'express';
import { ClientCompanyController } from '../controllers/ClientCompanyController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();
const controller = new ClientCompanyController();

router.use(authMiddleware);

router.post('/', controller.create.bind(controller));
router.get('/', controller.list.bind(controller));
router.put('/:id', controller.update.bind(controller));
router.delete('/:id', controller.delete.bind(controller));

export default router;
