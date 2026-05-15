import { Router } from 'express';
import { FileController } from '../controllers/FileController';

const router = Router();
const controller = new FileController();

// Listar todos os arquivos
router.get('/', controller.listAllFiles);

// Extrair texto de PDF
router.post('/:fileId/extract', controller.extractText);

// Buscar palavras-chave no texto extraído
router.post('/:fileId/search', controller.searchKeywords);

// Baixar arquivos de um contrato (do PNCP para o servidor)
router.post('/contracts/:contractId/download', controller.downloadFiles);

// Visualizar arquivo local (do servidor para o cliente)
router.get('/contracts/:contractId/view/:filename', controller.serveFile);

export default router;
