import { Request, Response } from 'express';
import { PdfService } from '../services/PdfService';
import { PncpService } from '../services/PncpService';
import prisma from '../config/database';
import { logger } from '../utils/logger';
import path from 'path';
import fs from 'fs/promises';

export class FileController {
  /**
   * POST /api/files/:fileId/extract
   * Extrai texto de um PDF baixado e salva no banco
   */
  async extractText(req: Request, res: Response) {
    const { fileId } = req.params;

    try {
      const file = await prisma.contractFile.findUnique({ where: { id: fileId } });
      if (!file || !file.filePath) {
        return res.status(404).json({ success: false, error: 'Arquivo não encontrado ou não baixado' });
      }

      // No Linux, precisamos garantir que o caminho do arquivo seja absoluto e correto
      const result = await PdfService.extractText(file.filePath);

      await prisma.contractFile.update({
        where: { id: fileId },
        data: {
          extractedText: result.text,
          textExtractedAt: new Date(),
        },
      });

      logger.success(`Texto extraído do arquivo ${fileId}: ${result.numpages} páginas`);

      res.json({
        success: true,
        data: {
          fileId,
          pages: result.numpages,
          textLength: result.text.length,
          preview: result.text.substring(0, 500) + '...',
        },
      });
    } catch (error) {
      logger.error(`Erro na extração do arquivo ${fileId}`, error);
      res.status(500).json({ success: false, error: `Falha na extração de texto: ${(error as Error).message}` });
    }
  }

  /**
   * POST /api/files/:fileId/search
   * Busca palavras-chave no texto extraído
   * Body: { keywords: string[] }
   */
  async searchKeywords(req: Request, res: Response) {
    const { fileId } = req.params;
    const { keywords } = req.body;

    if (!Array.isArray(keywords) || keywords.length === 0) {
      return res.status(400).json({ success: false, error: 'Array de keywords é obrigatório' });
    }

    try {
      const file = await prisma.contractFile.findUnique({ where: { id: fileId } });
      if (!file || !file.extractedText) {
        return res.status(400).json({ 
          success: false, 
          error: 'Texto ainda não extraído. Execute extração primeiro.' 
        });
      }

      const results = await PdfService.searchKeywords(file.extractedText, keywords);

      // Salvar resultados no banco
      const saved = await prisma.$transaction(
        results.map(r => 
          prisma.keywordSearch.create({
            data: {
              contractFileId: fileId,
              keyword: r.keyword,
              found: r.found,
              occurrences: r.occurrences,
              contextSnippet: r.contextSnippets.join(' | '),
            },
          })
        )
      );

      res.json({
        success: true,
        data: {
          fileId,
          keywordsSearched: keywords.length,
          keywordsFound: results.filter(r => r.found).length,
          results,
          savedCount: saved.length,
        },
      });
    } catch (error) {
      logger.error(`Erro na busca de keywords no arquivo ${fileId}`, error);
      res.status(500).json({ success: false, error: 'Falha na busca de palavras-chave' });
    }
  }

  /**
   * GET /api/files
   * Lista todos os arquivos de contratos
   */
  async listAllFiles(req: Request, res: Response) {
    try {
      const files = await prisma.contractFile.findMany({
        orderBy: { createdAt: 'desc' },
      });

      // Sincronizar status 'downloaded' com a realidade física do disco
      const syncFiles = await Promise.all(files.map(async (file) => {
        if (file.downloaded && file.filePath) {
          try {
            await fs.access(file.filePath);
            return file;
          } catch {
            // Arquivo não existe fisicamente, atualizar banco
            const updated = await prisma.contractFile.update({
              where: { id: file.id },
              data: { downloaded: false, filePath: null }
            });
            return updated;
          }
        }
        return file;
      }));

      res.json({
        success: true,
        data: syncFiles,
      });
    } catch (error) {
      logger.error('Erro ao listar arquivos', error);
      res.status(500).json({ success: false, error: 'Falha ao buscar arquivos' });
    }
  }

  /**
   * POST /api/contracts/:contractId/files/download
   * Baixa PDFs de um contrato específico da API PNCP
   */
  async downloadFiles(req: Request, res: Response) {
    const { contractId } = req.params;
    const { fileIds } = req.body; // Opcional: lista de IDs específicos para baixar

    try {
      const contract = await prisma.contract.findUnique({
        where: { id: contractId },
        include: { files: true },
      });

      if (!contract) {
        return res.status(404).json({ success: false, error: 'Contrato não encontrado' });
      }

      // Se fileIds for fornecido, buscamos apenas esses arquivos no banco
      // Se não, buscamos na API do PNCP para garantir que temos a lista atualizada
      let filesToDownload = [];

      if (fileIds && Array.isArray(fileIds) && fileIds.length > 0) {
        filesToDownload = await prisma.contractFile.findMany({
          where: {
            id: { in: fileIds },
            contractId: contractId
          }
        });
      } else {
        const pncpFiles = await PncpService.buscarArquivosDoContrato(contract.numeroControlePNCP);
        
        // Sincronizar com o banco antes de baixar
        for (const pFile of pncpFiles) {
          let dbFile = await prisma.contractFile.findFirst({
            where: { contractId, sequencialDocumento: pFile.sequencialDocumento.toString() }
          });

          if (!dbFile) {
            dbFile = await prisma.contractFile.create({
              data: {
                contractId,
                sequencialDocumento: pFile.sequencialDocumento.toString(),
                titulo: pFile.titulo,
                tipoDocumento: pFile.tipoDocumentoNome,
                url: pFile.url,
              }
            });
          }
          filesToDownload.push(dbFile);
        }
      }

      if (filesToDownload.length === 0) {
        return res.json({ success: true, message: 'Nenhum arquivo para baixar', downloaded: 0 });
      }

      let downloadedCount = 0;

      for (const file of filesToDownload) {
        try {
          if (file.downloaded && file.filePath) continue;

          // Baixar o binário
          const buffer = await PncpService.baixarArquivo(contract.numeroControlePNCP, file.sequencialDocumento, file.url || undefined);

          // Determinar a extensão correta
          let extension = '.pdf';
          if (file.titulo.toLowerCase().endsWith('.pdf')) extension = '';
          else if (file.titulo.toLowerCase().endsWith('.docx')) extension = '';
          else if (file.titulo.toLowerCase().endsWith('.zip')) extension = '';
          else if (file.titulo.toLowerCase().endsWith('.xlsx')) extension = '';
          
          const cleanTitle = file.titulo.replace(/[/\\?%*:|"<>]/g, '_');
          const filename = `${file.sequencialDocumento}_${cleanTitle}${extension}`;
          const filePath = PdfService.getContractDownloadPath(contractId, filename);
          
          const contractDir = path.dirname(filePath);
          await fs.mkdir(contractDir, { recursive: true });
          
          await fs.writeFile(filePath, buffer);

          await prisma.contractFile.update({
            where: { id: file.id },
            data: {
              downloaded: true,
              filePath: filePath,
              fileSize: buffer.length,
            }
          });

          downloadedCount++;
        } catch (fileError) {
          logger.error(`Erro ao baixar arquivo ${file.sequencialDocumento}:`, fileError);
        }
      }

      res.json({
        success: true,
        message: `Download concluído: ${downloadedCount} arquivos baixados`,
        downloaded: downloadedCount,
      });

    } catch (error) {
      logger.error(`Erro no download de arquivos do contrato ${contractId}`, error);
      res.status(500).json({ success: false, error: 'Falha ao processar downloads do PNCP' });
    }
  }

  /**
   * GET /api/contracts/:contractId/files/check
   * Apenas verifica se existem arquivos no PNCP e quantos
   */
  async checkFiles(req: Request, res: Response) {
    const { contractId } = req.params;

    try {
      const contract = await prisma.contract.findUnique({ where: { id: contractId } });
      if (!contract) {
        return res.status(404).json({ success: false, error: 'Contrato não encontrado' });
      }

      const pncpFiles = await PncpService.buscarArquivosDoContrato(contract.numeroControlePNCP);
      
      // Registrar arquivos no banco (sem baixar) para permitir seleção
      const savedFiles = [];
      for (const pFile of pncpFiles) {
        let dbFile = await prisma.contractFile.findFirst({
          where: { 
            contractId,
            sequencialDocumento: pFile.sequencialDocumento.toString() 
          }
        });

        if (!dbFile) {
          dbFile = await prisma.contractFile.create({
            data: {
              contractId,
              sequencialDocumento: pFile.sequencialDocumento.toString(),
              titulo: pFile.titulo,
              tipoDocumento: pFile.tipoDocumentoNome,
              url: pFile.url,
              downloaded: false
            }
          });
        }
        savedFiles.push(dbFile);
      }

      res.json({
        success: true,
        data: {
          contractId,
          count: savedFiles.length,
          files: savedFiles
        }
      });

    } catch (error) {
      logger.error(`Erro ao verificar arquivos do contrato ${contractId}`, error);
      res.status(500).json({ success: false, error: 'Falha ao verificar arquivos no PNCP' });
    }
  }

  /**
   * GET /api/files/contracts/:contractId/view/:filename
   * Serve o arquivo PDF local para visualização/download
   */
  async serveFile(req: Request, res: Response) {
    const { contractId, filename } = req.params;
    
    try {
      const DOWNLOADS_DIR = path.resolve(process.cwd(), 'downloads');
      const filePath = path.join(DOWNLOADS_DIR, contractId, filename);

      // Verificar se o arquivo existe e está dentro do diretório de downloads (segurança)
      if (!filePath.startsWith(DOWNLOADS_DIR)) {
        return res.status(403).json({ success: false, error: 'Acesso negado' });
      }

      await fs.access(filePath);
      
      res.sendFile(filePath);
    } catch (error) {
      logger.error(`Erro ao servir arquivo ${filename} do contrato ${contractId}`, error);
      res.status(404).json({ success: false, error: 'Arquivo não encontrado localmente' });
    }
  }
}
