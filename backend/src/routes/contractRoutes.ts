import { Router } from 'express';
import { ContractController } from '../controllers/ContractController';
import { FileController } from '../controllers/FileController';
import { validateFilters } from '../middleware/validateFilters';

const router = Router();
const contractController = new ContractController();
const fileController = new FileController();

// Listagem e busca com filtros
router.get('/', validateFilters, (req, res) => contractController.list(req, res));

// Detalhes de um contrato
router.get('/:id', (req, res) => contractController.getById(req, res));

// Disparar coleta manual do PNCP
router.post('/fetch', (req, res) => contractController.fetchFromPNCP(req, res));

// Status da coleta
router.get('/fetch/status', (req, res) => contractController.getFetchStatus(req, res));
router.post('/fetch/cancel', (req, res) => contractController.cancelFetch(req, res));

router.get('/:contractId/files/check', (req, res) => fileController.checkFiles(req, res));
router.post('/:contractId/files/download', (req, res) => fileController.downloadFiles(req, res));

export default router;
