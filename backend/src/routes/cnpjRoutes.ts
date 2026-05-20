import { Router } from 'express';
import { CnpjLookupController } from '../controllers/CnpjLookupController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();
const controller = new CnpjLookupController();

router.use(authMiddleware);

router.get('/:cnpj/lookup', controller.lookup.bind(controller));

export default router;
