import { Request, Response } from 'express';
import { UserManagementService } from '../services/UserManagementService';

export class UserController {
  private userManagementService = new UserManagementService();

  async list(req: Request, res: Response) {
    try {
      const users = await this.userManagementService.listAll();
      return res.json({ success: true, data: users });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  async create(req: Request, res: Response) {
    try {
      // O req.user já foi validado pelo middleware (deve ser ADMIN)
      const { name, email, role } = req.body;

      if (!name || !email || !role) {
        return res.status(400).json({ success: false, error: 'Dados incompletos.' });
      }

      const result = await this.userManagementService.createUser({ name, email, role });
      return res.status(201).json({ success: true, ...result });
    } catch (error: any) {
      return res.status(400).json({ success: false, error: error.message });
    }
  }

  async updateStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!status) {
        return res.status(400).json({ success: false, error: 'Status é obrigatório.' });
      }

      const updated = await this.userManagementService.updateStatus(id, status);
      return res.json({ success: true, data: updated });
    } catch (error: any) {
      return res.status(400).json({ success: false, error: error.message });
    }
  }

  async updateRole(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { role } = req.body;

      if (!role) {
        return res.status(400).json({ success: false, error: 'Role é obrigatória.' });
      }

      const updated = await this.userManagementService.updateRole(id, role);
      return res.json({ success: true, data: updated });
    } catch (error: any) {
      return res.status(400).json({ success: false, error: error.message });
    }
  }

  async resetPassword(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await this.userManagementService.resetPassword(id);
      return res.json({ success: true, ...result });
    } catch (error: any) {
      return res.status(400).json({ success: false, error: error.message });
    }
  }
}
