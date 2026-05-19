import prisma from '../config/database';
import { logger } from '../utils/logger';

export type LogOperation = 'API_FETCH' | 'PDF_DOWNLOAD' | 'TEXT_EXTRACTION' | 'NOTIFICATION';

export class LogService {
  /**
   * Registra um erro no banco de dados com mensagem amigável
   */
  static async logError(params: {
    operation: LogOperation;
    error: any;
    contractId?: string;
    userId?: string;
    requestData?: any;
    responseData?: any;
  }) {
    const { operation, error, contractId, userId, requestData, responseData } = params;
    
    const errorMessage = error instanceof Error ? error.message : String(error);
    const friendlyMessage = this.translateError(operation, errorMessage);

    try {
      return await prisma.logError.create({
        data: {
          operation,
          contractId,
          userId,
          errorMessage: friendlyMessage,
          errorStack: error instanceof Error ? error.stack : undefined,
          requestData: requestData || undefined,
          responseData: responseData || undefined,
        },
      });
    } catch (dbError) {
      logger.error('Falha crítica ao salvar Log de Erro no Banco', dbError);
    }
  }

  /**
   * Traduz mensagens técnicas para explicações amigáveis ao usuário
   */
  private static translateError(operation: LogOperation, message: string): string {
    const msg = message.toLowerCase();

    // Erros de PDF / Extração
    if (operation === 'TEXT_EXTRACTION' || operation === 'PDF_DOWNLOAD') {
      if (msg.includes('invalid pdf structure') || msg.includes('invalidpdfexception')) {
        return 'O arquivo PDF está corrompido ou tem uma estrutura interna inválida que impede a leitura automática.';
      }
      if (msg.includes('assinatura de pdf inválida') || msg.includes('conteúdo detectado: html')) {
        return 'O portal do PNCP retornou uma página de erro (HTML) em vez do arquivo PDF real. Isso geralmente acontece quando o link do documento está quebrado no portal.';
      }
      if (msg.includes('bad fcheck') || msg.includes('flate stream')) {
        return 'O arquivo usa uma compressão de dados que não é suportada ou está incompleta.';
      }
      if (msg.includes('403') || msg.includes('forbidden')) {
        return 'Acesso negado pelo servidor do órgão. O download foi bloqueado por restrições de segurança do portal original.';
      }
      if (msg.includes('404') || msg.includes('not found')) {
        return 'O arquivo não foi encontrado no servidor de origem. O link fornecido pelo PNCP aponta para um endereço inexistente.';
      }
      if (msg.includes('timeout') || msg.includes('etimedout')) {
        return 'O servidor do órgão demorou muito para responder e a conexão foi encerrada.';
      }
    }

    // Erros de API / Coleta
    if (operation === 'API_FETCH') {
      if (msg.includes('network error') || msg.includes('econnrefused')) {
        return 'Não foi possível conectar ao portal do PNCP. Verifique sua conexão ou tente novamente mais tarde.';
      }
      if (msg.includes('500') || msg.includes('502') || msg.includes('503')) {
        return 'O portal do PNCP está enfrentando instabilidade técnica no momento.';
      }
      if (msg.includes('429') || msg.includes('too many requests')) {
        return 'Limite de requisições excedido. O sistema aguardará alguns minutos antes de tentar novamente.';
      }
    }

    // Padrão: Retorna a mensagem original se não houver tradução específica, 
    // mas limpa um pouco se for muito técnica
    return message.replace(/Error: /g, '').trim();
  }

  /**
   * Lista logs com filtros
   */
  static async listLogs(filters: { resolved?: boolean; operation?: string }) {
    return prisma.logError.findMany({
      where: {
        resolved: filters.resolved,
        operation: filters.operation as any,
      },
      include: {
        contract: {
          select: {
            numeroControlePNCP: true,
            nomeRazaoSocialFornecedor: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: 100
    });
  }

  /**
   * Marca um log como resolvido
   */
  static async resolve(id: string) {
    return prisma.logError.update({
      where: { id },
      data: {
        resolved: true,
        resolvedAt: new Date()
      }
    });
  }
}
