import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../config/database';
import { logger } from '../utils/logger';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_change_me';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

export class AuthController {
  /**
   * POST /api/auth/register
   * Cadastro de novo usuário
   */
  async register(req: Request, res: Response) {
    const { name, email, password } = req.body;

    // Validação
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Nome, email e senha são obrigatórios',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'Senha deve ter no mínimo 6 caracteres',
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        error: 'Email inválido',
      });
    }

    try {
      // Verifica se email já existe
      const existente = await prisma.user.findUnique({ where: { email } });
      if (existente) {
        return res.status(409).json({
          success: false,
          error: 'Email já cadastrado',
        });
      }

      // Hash da senha
      const saltRounds = 12;
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      // Cria usuário
      const user = await prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          name,
          plano: 'GRATUITO',
          leadsPorDia: 5,
        },
        select: {
          id: true,
          email: true,
          name: true,
          plano: true,
          createdAt: true,
        },
      });

      // Gera token JWT
      const token = jwt.sign(
        { userId: user.id, email: user.email, plano: user.plano },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN as any }
      );


      logger.success(`Novo usuário cadastrado: ${email}`);

      res.status(201).json({
        success: true,
        data: {
          user,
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
   * Login de usuário existente
   */
  async login(req: Request, res: Response) {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email e senha são obrigatórios',
      });
    }

    try {
      const user = await prisma.user.findUnique({ where: { email } });

      if (!user) {
        return res.status(401).json({
          success: false,
          error: 'Email ou senha incorretos',
        });
      }

      const passwordValid = await bcrypt.compare(password, user.password);

      if (!passwordValid) {
        return res.status(401).json({
          success: false,
          error: 'Email ou senha incorretos',
        });
      }

      if (!user.ativo) {
        return res.status(403).json({
          success: false,
          error: 'Conta desativada',
        });
      }

      const token = jwt.sign(
        { userId: user.id, email: user.email, plano: user.plano },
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
          },
          token,
        },
      });
    } catch (error) {
      logger.error('Erro no login', error);
      res.status(500).json({ success: false, error: 'Erro ao autenticar' });
    }
  }

  /**
   * POST /api/auth/logout
   * Logout (cliente remove token, servidor apenas loga)
   */
  async logout(req: Request, res: Response) {
    // JWT é stateless — logout é feito no cliente removendo o token
    res.json({ success: true, message: 'Logout realizado' });
  }

  /**
   * GET /api/auth/me
   * Retorna dados do usuário logado
   */
  async getMe(req: Request, res: Response) {
    try {
      const userId = (req as any).userId; // Setado pelo middleware de auth

      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          name: true,
          plano: true,
          leadsPorDia: true,
          createdAt: true,
        },
      });

      if (!user) {
        return res.status(404).json({ success: false, error: 'Usuário não encontrado' });
      }

      res.json({ success: true, data: user });
    } catch (error) {
      logger.error('Erro ao buscar usuário', error);
      res.status(500).json({ success: false, error: 'Erro ao buscar dados' });
    }
  }
}
