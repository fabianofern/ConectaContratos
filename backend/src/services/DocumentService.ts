import pdf from 'pdf-parse';
import mammoth from 'mammoth';
import * as XLSX from 'xlsx';
import fs from 'fs/promises';
import path from 'path';
import { logger } from '../utils/logger';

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
      metadata: data.info
    };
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
