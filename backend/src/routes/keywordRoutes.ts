import { Router } from 'express';
import { KeywordController } from '../controllers/KeywordController';

const router = Router();
const keywordController = new KeywordController();

// Keywords
router.get('/', (req, res) => keywordController.listKeywords(req, res));
router.post('/', (req, res) => keywordController.createKeyword(req, res));
router.put('/:id', (req, res) => keywordController.updateKeyword(req, res));
router.delete('/:id', (req, res) => keywordController.deleteKeyword(req, res));

// Terms
router.get('/:id/terms', (req, res) => keywordController.listTerms(req, res));
router.post('/:id/terms', (req, res) => keywordController.createTerm(req, res));

// Rotas de terms que usam o termId, vamos colocar na raiz de terms para evitar conflito
// Mas como já temos /api/keywords, podemos usar um alias ou rota separada, ou tratar aqui mesmo.
// O ideal seria um router.put('/terms/:id') mas este router está montado em /api/keywords
// Vamos aceitar PUT/DELETE em /api/keywords/terms/:id
router.put('/terms/:id', (req, res) => keywordController.updateTerm(req, res));
router.delete('/terms/:id', (req, res) => keywordController.deleteTerm(req, res));

export default router;
