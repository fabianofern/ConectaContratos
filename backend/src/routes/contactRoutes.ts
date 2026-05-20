import { Router } from 'express';
import { ContactController } from '../controllers/ContactController';
import { authMiddleware } from '../middleware/authMiddleware';

// Rotas de contatos ficam aninhadas em opportunities no app.ts, ex: /api/opportunities/:id/contacts
const router = Router({ mergeParams: true });
const controller = new ContactController();

router.use(authMiddleware);

router.post('/', controller.create.bind(controller));
router.get('/', controller.list.bind(controller));

export default router;
