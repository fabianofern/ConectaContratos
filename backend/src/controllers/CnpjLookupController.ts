import { Request, Response } from 'express';
import { CnpjLookupService } from '../services/CnpjLookupService';

const cnpjLookupService = new CnpjLookupService();

export class CnpjLookupController {
  async lookup(req: Request, res: Response) {
    try {
      const { cnpj } = req.params;
      const data = await cnpjLookupService.lookup(cnpj);
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Erro ao consultar CNPJ.' });
    }
  }
}
