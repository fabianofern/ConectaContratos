import { Request, Response, NextFunction } from 'express';
import { PermissionService } from '../services/PermissionService';
import { MemberRole } from '@prisma/client';

const permissionService = new PermissionService();

export const checkPermission = (module: string) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).userId;
    const userRole = (req as any).userRole as MemberRole;

    if (!userId) {
      return res.status(401).json({ success: false, error: 'Não autenticado' });
    }

    // Regras gerais para visitante
    if (userRole === 'VISITANTE') {
      // Visitantes não podem fazer POST/PUT/PATCH/DELETE na maioria dos lugares
      // Vamos permitir apenas GET para tudo (e alguns POSTs específicos se necessário), 
      // mas como segurança, bloqueia requisições destrutivas:
      if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
         // Exceções se houver, no momento bloqueia tudo que não seja GET
         return res.status(403).json({ success: false, error: 'Visitante tem apenas permissão de leitura.' });
      }
    }

    const has = await permissionService.hasPermission(userId, module);

    if (!has) {
      return res.status(403).json({
        success: false,
        error: `Permissão negada para o módulo: ${module}`,
      });
    }

    next();
  };
};
