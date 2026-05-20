import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { logger } from '../utils/logger';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_change_me';

export interface AuthenticatedRequest extends Request {
  userId?: string;
  userEmail?: string;
  userPlano?: string;
}

export const authMiddleware = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      success: false,
      error: 'Token de autenticação não fornecido',
    });
  }

  const parts = authHeader.split(' ');

  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({
      success: false,
      error: 'Formato de token inválido. Use: Bearer <token>',
    });
  }

  const token = parts[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;

    req.userId = decoded.userId;
    req.userEmail = decoded.email;
    req.userPlano = decoded.plano;

    // Popula req.user para compatibilidade com controllers que usam req.user.userId
    (req as any).user = {
      userId: decoded.userId,
      email: decoded.email,
      plano: decoded.plano,
    };

    next();
  } catch (error) {
    logger.warn('Token inválido ou expirado', { token: token.substring(0, 10) + '...' });
    return res.status(401).json({
      success: false,
      error: 'Token inválido ou expirado',
    });
  }
};
