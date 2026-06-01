import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { logger } from '../utils/logger';
import prisma from '../config/database';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_change_me';

export interface AuthenticatedRequest extends Request {
  userId?: string;
  userEmail?: string;
  userPlano?: string;
  userRole?: string;
}

export const authMiddleware = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ success: false, error: 'Token de autenticação não fornecido' });
  }

  const parts = authHeader.split(' ');

  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({ success: false, error: 'Formato de token inválido. Use: Bearer <token>' });
  }

  const token = parts[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;

    req.userId = decoded.userId;
    req.userEmail = decoded.email;
    req.userPlano = decoded.plano;
    req.userRole = decoded.role;

    // Fetch full user record for password policies
    const fullUser = await prisma.user.findUnique({ where: { id: decoded.userId } });
    if (fullUser) {
      if (fullUser.status !== 'ATIVO' || !fullUser.ativo) {
         return res.status(403).json({ success: false, error: 'Conta desativada' });
      }
      (req as any).user = {
        userId: decoded.userId,
        email: decoded.email,
        plano: decoded.plano,
        role: fullUser.role,
        forcePasswordChange: fullUser.forcePasswordChange,
        passwordExpiresAt: fullUser.passwordExpiresAt,
      };
      req.userRole = fullUser.role;
    } else {
      return res.status(401).json({ success: false, error: 'Usuário não encontrado' });
    }

    // Verifica se o usuário precisa mudar a senha ou a senha expirou
    if ((req as any).user.forcePasswordChange || ((req as any).user.passwordExpiresAt && new Date((req as any).user.passwordExpiresAt) <= new Date())) {
      // Permite apenas os endpoints essenciais
      // Usa req.originalUrl (caminho completo) pois req.path é relativo ao mount do router
      const allowedSegments = ['change-password-required', 'auth/logout', 'auth/me'];
      if (!allowedSegments.some(seg => req.originalUrl.includes(seg))) {
        return res.status(403).json({
          success: false,
          error: 'É necessário trocar a senha antes de prosseguir',
        });
      }
    }
    next();
  } catch (error) {
    logger.warn('Token inválido ou expirado', { token: token.substring(0, 10) + '...' });
    return res.status(401).json({
      success: false,
      error: 'Token inválido ou expirado',
    });
  }
};
