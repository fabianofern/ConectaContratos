import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import { AutomationConfigController } from '../controllers/AutomationConfigController';
import { AutomationExecutionController } from '../controllers/AutomationExecutionController';
import { AutomationLogController } from '../controllers/AutomationLogController';

const router = Router();
const configController = new AutomationConfigController();
const executionController = new AutomationExecutionController();
const logController = new AutomationLogController();

// Todas as rotas precisam de autenticação
router.use(authMiddleware);

// Configs
router.post('/configs', (req, res) => { configController.create(req, res); });
router.get('/configs', (req, res) => { configController.list(req, res); });
router.get('/configs/stats', (req, res) => { configController.getStats(req, res); });
router.get('/configs/:id', (req, res) => { configController.getById(req, res); });
router.put('/configs/:id', (req, res) => { configController.update(req, res); });
router.patch('/configs/:id/status', (req, res) => { configController.updateStatus(req, res); });
router.delete('/configs/:id', (req, res) => { configController.delete(req, res); });

// Execution
router.post('/configs/:id/execute', (req, res) => { executionController.execute(req, res); });
router.post('/executions/:logId/cancel', (req, res) => { executionController.cancel(req, res); });
router.get('/executions/:logId/status', (req, res) => { executionController.status(req, res); });

// Logs
router.get('/logs', (req, res) => { logController.listLogs(req, res); });
router.get('/logs/:id', (req, res) => { logController.getLogById(req, res); });

export default router;
