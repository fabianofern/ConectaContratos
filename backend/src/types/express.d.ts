import { AuthenticatedRequest } from '../middleware/authMiddleware';

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        email: string;
        plano: string;
      };
    }
  }
}
