import pdf from 'pdf-parse';
import mammoth from 'mammoth';
import * as XLSX from 'xlsx';
import fs from 'fs/promises';
import path from 'path';
import { logger } from '../utils/logger';
import { LogService } from './LogService';

export interface ExtractionResult {
  text: string;
  numpages: number;
  metadata?: any;
}

export class DocumentService {
  private static readonly DOWNLOADS_DIR = path.resolve(process.cwd(), 'downloads');

  /**
   * Extrai texto de qualquer documento suportado (.pdf, .docx, .xlsx, .xls, .csv)
   */
  static async extractText(filePath: string): Promise<ExtractionResult> {
    const ext = path.extname(filePath).toLowerCase();

    try {
      switch (ext) {
        case '.pdf':
          return await this.extractFromPdf(filePath);
        case '.docx':
          return await this.extractFromDocx(filePath);
        case '.xlsx':
        case '.xls':
        case '.csv':
          return await this.extractFromSheet(filePath);
        default:
          throw new Error(`Formato não suportado: ${ext}`);
      }
    } catch (error) {
      logger.error(`Erro ao extrair texto de ${filePath}`, error);
      throw error;
    }
  }

  /**
   * Extrai texto de PDF com marcadores de página
   */
  private static async extractFromPdf(filePath: string): Promise<ExtractionResult> {
    const buffer = await fs.readFile(filePath);
    
    // Validar se é realmente um PDF (assinatura %PDF-)
    const signature = buffer.slice(0, 5).toString();
    if (signature !== '%PDF-') {
      // Verificar se é um HTML (muito comum quando o download falha e vem um erro 403/404 em HTML)
      const isHtml = buffer.slice(0, 100).toString().toLowerCase().includes('<html');
      if (isHtml) {
        throw new Error('O arquivo não é um PDF válido (conteúdo detectado: HTML). Provavelmente houve um erro no download do portal.');
      }
      throw new Error(`Assinatura de PDF inválida: ${signature}`);
    }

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

    try {
      const data = await pdf(buffer, options);
      return {
        text: data.text,
        numpages: data.numpages,
        metadata: data.info
      };
    } catch (err) {
      if ((err as any).name === 'InvalidPDFException') {
        throw new Error('Estrutura do PDF corrompida ou inválida.');
      }
      throw err;
    }
  }

  /**
   * Extrai texto de DOCX (Word)
   */
  private static async extractFromDocx(filePath: string): Promise<ExtractionResult> {
    const result = await mammoth.extractRawText({ path: filePath });
    return {
      text: result.value,
      numpages: 1, // Mammoth não divide por páginas facilmente
      metadata: result.messages
    };
  }

  /**
   * Extrai texto de Planilhas (Excel/CSV)
   */
  private static async extractFromSheet(filePath: string): Promise<ExtractionResult> {
    const workbook = XLSX.readFile(filePath);
    let fullText = '';
    
    for (const sheetName of workbook.SheetNames) {
      const worksheet = workbook.Sheets[sheetName];
      // Converte para texto plano (pode ser CSV ou string)
      const sheetText = XLSX.utils.sheet_to_txt(worksheet);
      fullText += `\n--- Aba: ${sheetName} ---\n${sheetText}`;
    }

    return {
      text: fullText,
      numpages: workbook.SheetNames.length, // Usamos o número de abas como "páginas"
      metadata: workbook.Props
    };
  }

  static getContractDownloadPath(contractId: string, filename: string): string {
    return path.join(this.DOWNLOADS_DIR, contractId, filename);
  }
}
