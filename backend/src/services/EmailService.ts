import axios from 'axios';
import { logger } from '../utils/logger';

export class EmailService {
  async send(
    apiKey: string,
    from: string,
    name: string,
    to: string,
    subject: string,
    html: string
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      const fromHeader = name ? `${name} <${from}>` : from;
      
      const response = await axios.post(
        'https://api.resend.com/emails',
        {
          from: fromHeader,
          to,
          subject,
          html,
        },
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.data && response.data.id) {
        logger.info(`E-mail enviado via Resend com sucesso para ${to}. ID: ${response.data.id}`);
        return { success: true, messageId: response.data.id };
      }

      throw new Error(JSON.stringify(response.data));
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || error.message || String(error);
      logger.error(`Erro ao enviar e-mail via Resend para ${to}:`, errorMsg);
      return { success: false, error: errorMsg };
    }
  }
}
