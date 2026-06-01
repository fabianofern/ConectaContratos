import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../config/database';
import { logger } from '../utils/logger';
import { PermissionService } from '../services/PermissionService';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_change_me';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

const permissionService = new PermissionService();

export class AuthController {
  /**
   * POST /api/auth/register
   * Cadastro de novo usuário — desabilitado ou ajustado.
   * No novo fluxo de empresa única, os usuários são convidados pelo admin.
   * Por enquanto, deixaremos um registro básico que cria o primeiro usuário (admin)
   * ou podemos simplesmente retornar um erro se o sistema for invite-only.
   */
  async register(req: Request, res: Response) {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: 'Nome, email e senha são obrigatórios' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, error: 'Senha deve ter no mínimo 6 caracteres' });
    }

    try {
      const existente = await prisma.user.findUnique({ where: { email } });
      if (existente) {
        return res.status(409).json({ success: false, error: 'Email já cadastrado' });
      }

      const count = await prisma.user.count();
      // O primeiro usuário a se registrar será ADMIN, os demais precisarão de convite.
      // Ou podemos bloquear o registro caso haja pelo menos um usuário no sistema.
      if (count > 0) {
        return res.status(403).json({ success: false, error: 'O cadastro público está desabilitado. Peça um convite ao administrador.' });
      }

      const hashedPassword = await bcrypt.hash(password, 12);
      const user = await prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          name,
          plano: 'GRATUITO',
          leadsPorDia: 5,
          role: 'ADMIN',
          status: 'ATIVO',
          ativo: true,
          forcePasswordChange: false,
        },
      });

      const token = jwt.sign(
        { userId: user.id, email: user.email, plano: user.plano, role: user.role },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN as any }
      );

      logger.success(`Primeiro usuário (ADMIN) cadastrado: ${email}`);

      res.status(201).json({
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
          },
          token,
        },
      });
    } catch (error) {
      logger.error('Erro no cadastro', error);
      res.status(500).json({ success: false, error: 'Erro ao criar conta' });
    }
  }

  /**
   * POST /api/auth/login
   */
  async login(req: Request, res: Response) {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email e senha são obrigatórios' });
    }

    try {
      const user = await prisma.user.findUnique({ where: { email } });

      if (!user) {
        return res.status(401).json({ success: false, error: 'Email ou senha incorretos' });
      }

      const passwordValid = await bcrypt.compare(password, user.password);

      if (!passwordValid) {
        return res.status(401).json({ success: false, error: 'Email ou senha incorretos' });
      }

      if (user.status !== 'ATIVO' || !user.ativo) {
        return res.status(403).json({ success: false, error: 'Conta desativada' });
      }

      // Check if temporary password expired
      if (user.passwordExpiresAt && new Date() > user.passwordExpiresAt) {
        return res.status(403).json({ success: false, error: 'Senha temporária expirada. Solicite uma nova ao administrador.' });
      }

      const permissions = await permissionService.getUserPermissions(user.id);
      const visibleTabs = await permissionService.getVisibleTabs(user.id);

      const token = jwt.sign(
        { userId: user.id, email: user.email, plano: user.plano, role: user.role },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN as any }
      );

      logger.success(`Login realizado: ${email}`);

      res.json({
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            plano: user.plano,
            role: user.role,
            forcePasswordChange: user.forcePasswordChange,
          },
          token,
          permissions,
          visibleTabs,
        },
      });
    } catch (error) {
      logger.error('Erro no login', error);
      res.status(500).json({ success: false, error: 'Erro ao autenticar' });
    }
  }

  async logout(req: Request, res: Response) {
    res.json({ success: true, message: 'Logout realizado' });
  }

  async getMe(req: Request, res: Response) {
    try {
      const userId = (req as any).userId;

      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          name: true,
          plano: true,
          role: true,
          status: true,
          leadsPorDia: true,
          forcePasswordChange: true,
          createdAt: true,
        },
      });

      if (!user) {
        return res.status(404).json({ success: false, error: 'Usuário não encontrado' });
      }

      const permissions = await permissionService.getUserPermissions(userId);
      const visibleTabs = await permissionService.getVisibleTabs(userId);

      res.json({
        success: true,
        data: {
          user,
          permissions,
          visibleTabs,
        },
      });
    } catch (error) {
      logger.error('Erro ao buscar usuário', error);
      res.status(500).json({ success: false, error: 'Erro ao buscar dados' });
    }
  }

  async changePasswordRequired(req: Request, res: Response) {
    const userId = (req as any).userId;
    const { newPassword } = req.body;

    // Regras de validação conforme PRD
    const passwordRegex = /^[A-Z](?=.*\d)(?=.*[!@#$%^&*]).{7,}$/;
    if (!newPassword || !passwordRegex.test(newPassword)) {
      return res.status(400).json({
        success: false,
        error: 'Nova senha não atende aos requisitos de segurança (Letra maiúscula inicial, mínimo 8 caracteres, 1 especial, 1 número).',
      });
    }

    try {
      const saltRounds = 12;
      const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

      const user = await prisma.user.update({
        where: { id: userId },
        data: {
          password: hashedPassword,
          forcePasswordChange: false,
          passwordExpiresAt: null, // Limpar validade temporária
        },
      });

      logger.success(`Senha redefinida com sucesso para: ${user.email}`);

      res.json({
        success: true,
        message: 'Senha alterada com sucesso!',
      });
    } catch (error) {
      logger.error('Erro ao alterar senha obrigatória', error);
      res.status(500).json({ success: false, error: 'Erro ao alterar senha' });
    }
  }

  // Novo endpoint: Esqueceu a senha (Público)
  async forgotPassword(req: Request, res: Response) {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, error: 'E-mail obrigatório' });

    try {
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        // Retornar sucesso de qualquer maneira por segurança
        return res.json({ success: true, message: 'Solicitação enviada ao administrador.' });
      }

      // Evita duplicação se já estiver PENDENTE
      const pendingReq = await prisma.passwordResetRequest.findUnique({ where: { userId: user.id } });
      if (!pendingReq) {
        await prisma.passwordResetRequest.create({
          data: {
            userId: user.id,
            token: 'REQUEST', // Placeholder for admin approval
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24h
          }
        });
      }
      
      res.json({ success: true, message: 'Solicitação enviada ao administrador.' });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Erro ao processar solicitação.' });
    }
  }
}
