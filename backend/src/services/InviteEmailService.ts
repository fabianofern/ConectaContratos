import nodemailer from 'nodemailer';
import { logger } from '../utils/logger';

const SMTP_HOST = process.env.SMTP_HOST;
const SMTP_PORT = parseInt(process.env.SMTP_PORT || '587', 10);
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;
const SMTP_FROM = process.env.SMTP_FROM || 'noreply@conectacontratos.com.br';
const APP_URL = process.env.APP_URL || 'http://localhost:5173';

export class InviteEmailService {
  private transporter: nodemailer.Transporter | null = null;

  constructor() {
    if (SMTP_HOST && SMTP_USER && SMTP_PASS) {
      const transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port: SMTP_PORT,
        secure: SMTP_PORT === 465,
        auth: {
          user: SMTP_USER,
          pass: SMTP_PASS,
        },
      });
    }
  }

  async sendInvite(email: string, name: string, groupName: string, invitedByName: string, token: string) {
    if (!this.transporter) {
      logger.warn('SMTP não configurado. Email de convite não enviado.');
      return { sent: false, message: 'SMTP não configurado' };
    }

    const activateUrl = `${APP_URL}/activate?token=${token}`;

    try {
      await this.transporter.sendMail({
        from: `"ConectaContratos" <${SMTP_FROM}>`,
        to: email,
        subject: 'Você foi convidado para ConectaContratos',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #1e40af;">Bem-vindo à ConectaContratos!</h2>
            <p>Olá, <strong>${name}</strong>!</p>
            <p>Você foi convidado por <strong>${invitedByName}</strong> para participar do grupo <strong>${groupName}</strong> na plataforma ConectaContratos.</p>
            <p>Para ativar sua conta e começar a usar a plataforma, clique no botão abaixo:</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${activateUrl}" style="background: #1e40af; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: bold;">
                Ativar Minha Conta
              </a>
            </div>
            <p style="color: #666; font-size: 14px;">Este link é válido por 7 dias. Se expirar, peça ao administrador para reenviar o convite.</p>
            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
            <p style="color: #999; font-size: 12px;">Se você não esperava este convite, ignore este email.</p>
          </div>
        `,
      });

      logger.success(`Email de convite enviado para ${email}`);
      return { sent: true };
    } catch (error) {
      logger.error('Erro ao enviar email de convite', error);
      return { sent: false, message: 'Erro ao enviar email' };
    }
  }
}
