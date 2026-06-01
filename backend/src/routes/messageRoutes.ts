import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import { MessageConfigController } from '../controllers/MessageConfigController';
import { MessageLogController } from '../controllers/MessageLogController';
import { MessageSendController } from '../controllers/MessageSendController';

const router = Router();
const configController = new MessageConfigController();
const logController = new MessageLogController();
const sendController = new MessageSendController();

// Todas as rotas de mensagens exigem autenticação
router.use(authMiddleware);

// Configurações
router.get('/configs', (req, res) => { configController.getConfig(req, res); });
router.put('/configs', (req, res) => { configController.update(req, res); });
router.get('/whatsapp/status', (req, res) => { configController.getWhatsappStatus(req, res); });
router.post('/whatsapp/disconnect', (req, res) => { configController.disconnectWhatsapp(req, res); });
router.post('/email/test', (req, res) => { configController.testEmailSend(req, res); });

// Histórico/Logs
router.get('/logs', (req, res) => { logController.list(req, res); });
router.get('/logs/:id', (req, res) => { logController.getById(req, res); });
router.post('/logs/:id/retry', (req, res) => { logController.retry(req, res); });

// Envios
router.post('/send', (req, res) => { sendController.send(req, res); });
router.post('/send-auto', (req, res) => { sendController.sendAuto(req, res); });

export default router;
