import { Router } from 'express';
import { UserController } from '../controllers/UserController';
import { authMiddleware } from '../middleware/authMiddleware';
// Vamos criar/usar o permissionMiddleware para validar perfis depois
// import { permissionMiddleware } from '../middlewares/permissionMiddleware';

const router = Router();
const userController = new UserController();

// Apenas ADMIN pode acessar essas rotas (poderia criar um middleware específico checkRole('ADMIN'))
// Vamos assumir que authMiddleware protege as rotas, mas o admin role check deve ser adicionado

router.use(authMiddleware);

// Middleware temporário in-line para checar se é admin
const requireAdmin = (req: any, res: any, next: any) => {
  if (req.user?.role !== 'ADMIN') {
    return res.status(403).json({ success: false, error: 'Acesso negado: Perfil ADMIN necessário.' });
  }
  next();
};

router.use(requireAdmin);

router.get('/', (req, res) => userController.list(req, res));
router.post('/', (req, res) => userController.create(req, res));
router.patch('/:id/status', (req, res) => userController.updateStatus(req, res));
router.patch('/:id/role', (req, res) => userController.updateRole(req, res));
router.post('/:id/reset-password', (req, res) => userController.resetPassword(req, res));

export default router;
