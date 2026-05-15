import pdf from 'pdf-parse';
import fs from 'fs/promises';
import path from 'path';
import { logger } from '../utils/logger';

export interface PdfExtractResult {
  text: string;
  numpages: number;
  info: any;
}

export interface KeywordSearchResult {
  keyword: string;
  found: boolean;
  occurrences: number;
  contextSnippets: string[];  // Trechos com ±100 caracteres
}

export class PdfService {
  private static readonly DOWNLOADS_DIR = path.resolve(process.cwd(), 'downloads');

  /**
   * Extrai texto de um arquivo PDF com marcadores de página
   * @param filePath Caminho absoluto do PDF
   */
  static async extractText(filePath: string): Promise<PdfExtractResult> {
    try {
      const buffer = await fs.readFile(filePath);
      
      // Opção customizada para injetar marcador de página no texto
      const options = {
        pagerender: function(pageData: any) {
          return pageData.getTextContent()
            .then(function(textContent: any) {
              let lastY, text = ` [[PAGE_${pageData.pageIndex + 1}]] `;
              for (let item of textContent.items) {
                if (lastY == item.transform[5] || !lastY) {
                  text += item.str;
                } else {
                  text += '\n' + item.str;
                }
                lastY = item.transform[5];
              }
              return text;
            });
        }
      };

      const data = await pdf(buffer, options);

      return {
        text: data.text,
        numpages: data.numpages,
        info: data.info,
      };
    } catch (error) {
      logger.error(`Erro ao extrair texto de ${filePath}`, error);
      throw new Error(`Falha na extração de PDF: ${(error as Error).message}`);
    }
  }

  /**
   * Busca palavras-chave no texto extraído
   * @param text Texto completo do PDF
   * @param keywords Array de palavras a buscar (case-insensitive)
   */
  static async searchKeywords(
    text: string, 
    keywords: string[]
  ): Promise<KeywordSearchResult[]> {
    const textLower = text.toLowerCase();
    const results: KeywordSearchResult[] = [];

    for (const keyword of keywords) {
      const keywordLower = keyword.toLowerCase().trim();
      if (!keywordLower) continue;

      // Regex global, case-insensitive, tratando caracteres especiais
      const escapedKeyword = keywordLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escapedKeyword, 'gi');
      const matches = textLower.match(regex);
      const occurrences = matches ? matches.length : 0;

      // Extrair contextos (até 3 snippets)
      const contextSnippets: string[] = [];
      if (occurrences > 0) {
        const indices: number[] = [];
        let match;
        const searchRegex = new RegExp(escapedKeyword, 'gi');

        while ((match = searchRegex.exec(textLower)) !== null && indices.length < 3) {
          indices.push(match.index);
        }

        for (const idx of indices) {
          const start = Math.max(0, idx - 100);
          const end = Math.min(text.length, idx + keywordLower.length + 100);
          const snippet = text.substring(start, end).replace(/\s+/g, ' ').trim();
          contextSnippets.push(`...${snippet}...`);
        }
      }

      results.push({
        keyword,
        found: occurrences > 0,
        occurrences,
        contextSnippets,
      });
    }

    return results;
  }

  /**
   * Garante que o diretório de downloads existe
   */
  static async ensureDownloadsDir(): Promise<void> {
    try {
      await fs.access(this.DOWNLOADS_DIR);
    } catch {
      await fs.mkdir(this.DOWNLOADS_DIR, { recursive: true });
      logger.info(`Diretório de downloads criado: ${this.DOWNLOADS_DIR}`);
    }
  }

  /**
   * Retorna o caminho para salvar PDF de um contrato
   */
  static getContractDownloadPath(contractId: string, filename: string): string {
    return path.join(this.DOWNLOADS_DIR, contractId, filename);
  }
}
