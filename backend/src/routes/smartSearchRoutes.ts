import { Router } from 'express';
import { SmartSearchService } from '../services/SmartSearchService';
import { logger } from '../utils/logger';

const router = Router();
const smartSearchService = new SmartSearchService();

router.post('/', async (req, res) => {
  try {
    const { keywordId, termosIds = [], buscaLivre, termosManuais = [] } = req.body;

    if (!keywordId && !buscaLivre?.trim()) {
      return res.status(400).json({ success: false, error: 'Forneça uma Palavra-Chave ou um termo de Busca Livre' });
    }

    const results = await smartSearchService.search({
      keywordId,
      termosIds,
      buscaLivre,
      termosManuais
    });

    res.json({ success: true, data: results });
  } catch (error: any) {
    logger.error('Erro na busca inteligente', error);
    res.status(500).json({ success: false, error: error.message || 'Erro interno na busca' });
  }
});

export default router;
