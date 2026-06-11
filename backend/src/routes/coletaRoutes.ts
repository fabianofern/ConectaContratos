import { Router } from 'express';
import { ColetaController } from '../controllers/ColetaController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();
const controller = new ColetaController();

router.post('/executar', authMiddleware, (req, res) => { controller.executarManual(req, res); });
router.post('/cancelar', authMiddleware, (req, res) => { controller.cancelarColeta(req, res); });
router.get('/historico', authMiddleware, (req, res) => { controller.listarHistorico(req, res); });
router.post('/limpar-vencidos', authMiddleware, (req, res) => { controller.limparVencidos(req, res); });

export default router;
