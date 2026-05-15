import { Router } from 'express';
import { ColetaController } from '../controllers/ColetaController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();
const controller = new ColetaController();

// Protegido: só admin/logado pode disparar manualmente
router.post('/executar', authMiddleware, controller.executarManual);
router.get('/historico', authMiddleware, controller.listarHistorico);

export default router;
