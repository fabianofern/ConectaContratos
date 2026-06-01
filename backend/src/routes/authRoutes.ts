import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();
const controller = new AuthController();
const authController = controller;

router.post('/register', controller.register);
router.post('/login', (req, res) => authController.login(req, res));
router.post('/logout', (req, res) => authController.logout(req, res));
router.post('/forgot-password', (req, res) => authController.forgotPassword(req, res));
router.get('/me', authMiddleware, controller.getMe);
router.post('/change-password-required', authMiddleware, controller.changePasswordRequired);

export default router;
