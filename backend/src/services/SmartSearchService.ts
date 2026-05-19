import fs from 'fs/promises';
import path from 'path';
import prisma from '../config/database';
import { DocumentService } from './DocumentService';
import { logger } from '../utils/logger';
import { LogService } from './LogService';

export interface SmartSearchRequest {
  buscaLivre?: string;
  keywordId?: string;
  termosIds?: string[]; // Lista de IDs de termos marcados
  termosManuais?: string[]; // Lista de termos digitados manualmente
}

export interface TermoEncontrado {
  termo: string;
  arquivo: string;
  pagina: number;
  contexto: string;
}

export interface ProdutoDetectado {
  palavraChave: string;
  termosEncontrados: TermoEncontrado[];
}

export interface SearchResult {
  contractId: string;
  numeroControlePNCP: string;
  empresa: string;
  cnpj: string;
  valorGlobal: number;
  vigencia: string;
  objeto: string;
  produtosDetectados: ProdutoDetectado[];
}

export class SmartSearchService {
  private readonly DOWNLOADS_DIR = path.resolve(process.cwd(), 'downloads');

  async search(params: SmartSearchRequest): Promise<SearchResult[]> {
    const { keywordId, termosIds = [], buscaLivre, termosManuais = [] } = params;

    let searchTerms: string[] = [...termosManuais];
    let keywordName = 'Busca Livre';

    // Se houver keywordId, buscar no banco
    if (keywordId) {
      const keyword = await prisma.keyword.findUnique({
        where: { id: keywordId },
        include: {
          terms: {
            where: { id: { in: termosIds } }
          }
        }
      });

      if (keyword) {
        keywordName = keyword.nome;
        // Incluir o nome da palavra-chave E seus termos relacionados na busca
        searchTerms.push(keyword.nome);
        searchTerms = searchTerms.concat(keyword.terms.map(t => t.termo));
      }
    }

    if (buscaLivre && buscaLivre.trim().length > 0) {
      searchTerms.push(buscaLivre.trim());
    }

    // Remover duplicados e termos vazios
    searchTerms = Array.from(new Set(searchTerms.filter(t => t.trim().length > 0)));

    if (searchTerms.length === 0) {
      return [];
    }

    const resultsMap = new Map<string, SearchResult>();

    // Varre o diretório de downloads
    let contractDirs: string[] = [];
    try {
      const entries = await fs.readdir(this.DOWNLOADS_DIR, { withFileTypes: true });
      contractDirs = entries.filter(e => e.isDirectory()).map(e => e.name);
    } catch (err) {
      return [];
    }

    for (const contractId of contractDirs) {
      const contractPath = path.join(this.DOWNLOADS_DIR, contractId);
      let docFiles: string[] = [];
      try {
        const files = await fs.readdir(contractPath);
        const allowedExts = ['.pdf', '.docx', '.xlsx', '.xls', '.csv'];
        docFiles = files.filter(f => allowedExts.includes(path.extname(f).toLowerCase()));
      } catch (err) {
        continue;
      }

      if (docFiles.length === 0) continue;

      const termosEncontrados: TermoEncontrado[] = [];

      for (const file of docFiles) {
        const filePath = path.join(contractPath, file);
        try {
          const docData = await DocumentService.extractText(filePath);
          const textLower = docData.text.toLowerCase();

          for (const termo of searchTerms) {
            const termoLower = termo.toLowerCase().trim();
            // Melhora na busca: trata hífens como opcionais/flexíveis
            const escapedTerm = termoLower
              .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
              .replace(/-/g, '[-\\s]*');
            
            const regex = new RegExp(escapedTerm, 'gi');
            
            let match;
            let occurrencesCount = 0;
            while ((match = regex.exec(textLower)) !== null && occurrencesCount < 10) {
              occurrencesCount++;
              
              // Detectar página real via marcador [[PAGE_X]] (apenas para PDFs)
              const textBeforeMatch = docData.text.substring(0, match.index);
              const pageMarkers = textBeforeMatch.match(/\[\[PAGE_(\d+)\]\]/g);
              const actualPage = pageMarkers 
                ? parseInt(pageMarkers[pageMarkers.length - 1].match(/\d+/)![0]) 
                : 1;

              const start = Math.max(0, match.index - 60);
              const end = Math.min(docData.text.length, match.index + termoLower.length + 60);
              const snippet = docData.text.substring(start, end).replace(/\s+/g, ' ').replace(/\[\[PAGE_\d+\]\]/g, '').trim();

              termosEncontrados.push({
                termo: termo,
                arquivo: file,
                pagina: actualPage,
                contexto: `...${snippet}...`
              });
            }
          }
        } catch (err) {
          logger.error(`Erro processando PDF: ${filePath}`, err);
          await LogService.logError({
            operation: 'TEXT_EXTRACTION',
            error: err,
            contractId: contractId,
            requestData: { filePath }
          });
        }
      }

      if (termosEncontrados.length > 0) {
        const contract = await prisma.contract.findUnique({
          where: { id: contractId }
        });

        if (contract) {
          // Formatar vigência
          let vigenciaStr = 'N/A';
          if (contract.dataVigenciaInicio) {
            const inicio = contract.dataVigenciaInicio.toLocaleDateString('pt-BR');
            const fim = contract.dataVigenciaFim ? contract.dataVigenciaFim.toLocaleDateString('pt-BR') : 'Indeterminado';
            vigenciaStr = `${inicio} a ${fim}`;
          }

          resultsMap.set(contractId, {
            contractId: contract.id,
            numeroControlePNCP: contract.numeroControlePNCP,
            empresa: contract.nomeRazaoSocialFornecedor,
            cnpj: contract.niFornecedor,
            valorGlobal: contract.valorGlobal.toNumber(),
            vigencia: vigenciaStr,
            objeto: contract.objetoContrato,
            produtosDetectados: [
              {
                palavraChave: keywordName,
                termosEncontrados: termosEncontrados
              }
            ]
          });
        }
      }
    }

    return Array.from(resultsMap.values());
  }
}
