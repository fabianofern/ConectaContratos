import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { ContactService } from '../services/ContactService';

const contactService = new ContactService();

export class ContactController {
  async create(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.userId!;
      const { id: opportunityId } = req.params;
      const data = req.body;

      if (data.data) data.data = new Date(data.data);
      if (data.proximoLembrete) data.proximoLembrete = new Date(data.proximoLembrete);

      const contact = await contactService.addContact(userId, opportunityId, data);
      res.status(201).json(contact);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Erro ao registrar contato.' });
    }
  }

  async list(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.userId!;
      const { id: opportunityId } = req.params;
      const contacts = await contactService.listContacts(userId, opportunityId);
      res.json(contacts);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Erro ao listar contatos.' });
    }
  }
}
