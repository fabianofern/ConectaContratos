import { logger } from '../utils/logger';

// ─── INTERFACES ───

export interface PncpContract {
  numeroControlePNCP: string;
  numeroControlePncpCompra?: string;
  nomeRazaoSocialFornecedor: string;
  niFornecedor: string;
  tipoPessoa?: string;
  objetoContrato: string;
  valorGlobal: number;
  valorInicial?: number;
  dataAssinatura: string;
  dataVigenciaInicio?: string;
  dataVigenciaFim?: string;
  dataPublicacaoPncp?: string;
  tipoContrato?: {
    id: number;
    nome: string;
  };
  orgaoEntidade: {
    cnpj: string;
    razaoSocial: string;
    esferaId: string;
    poderId: string;
  };
  unidadeOrgao?: {
    nomeUnidade: string;
    ufSigla: string;
    codigoIbge?: string;
    municipioNome?: string;
  };
  categoriaProcesso?: {
    id: number;
    nome: string;
  };
  [key: string]: any;
}

export interface PncpApiResponse {
  totalRegistros: number;
  totalPaginas: number;
  numeroPagina: number;
  paginasRestantes: number;
  empty: boolean;
  data: PncpContract[];
}

export interface PncpFile {
  sequencialDocumento: string;
  titulo: string;
  tipoDocumentoNome?: string;
  url?: string;
  dataPublicacaoPncp?: string;
}

export interface ContractFileResult {
  contractId: string;
  files: PncpFile[];
  success: boolean;
  error?: string;
}

export interface ParsedContractId {
  cnpj: string;
  ano: string;
  sequencial: string;
}

// ─── CLASSE DE SERVIÇO ───

export class PncpService {
  private static readonly BASE_URL_CONSULTA = 'https://pncp.gov.br/api/consulta/v1/contratos';
  private static readonly BASE_URL_ARQUIVOS = 'https://pncp.gov.br/api/pncp/v1/orgaos';
  private static readonly REQUEST_DELAY_MS = parseInt(process.env.REQUEST_DELAY_MS || '2000');
  private static readonly MAX_RETRIES = parseInt(process.env.MAX_RETRIES || '3');

  /**
   * Consulta contratos por período de data
   * @param dataInicial Formato YYYYMMDD ou YYYY-MM-DD
   * @param dataFinal Formato YYYYMMDD ou YYYY-MM-DD
   * @param pagina Número da página (inicia em 1)
   * @param tamanhoPagina Itens por página (mín 10, máx 500)
   * @param cnpjOrgao Opcional: CNPJ do órgão (14 dígitos)
   */
  static async buscarContratos(
    dataInicial: string,
    dataFinal: string,
    pagina: number = 1,
    tamanhoPagina: number = 100,
    cnpjOrgao?: string,
    cnpjFornecedor?: string
  ): Promise<PncpApiResponse> {
    const dIni = dataInicial.replace(/-/g, '');
    const dFim = dataFinal.replace(/-/g, '');

    let url = `${this.BASE_URL_CONSULTA}?dataInicial=${dIni}&dataFinal=${dFim}&pagina=${pagina}&tamanhoPagina=${tamanhoPagina}`;

    if (cnpjOrgao && cnpjOrgao.trim() !== "") {
      url += `&cnpjOrgao=${cnpjOrgao.trim()}`;
    }

    if (cnpjFornecedor && cnpjFornecedor.trim() !== "") {
      url += `&codigoCnpjFornecedor=${cnpjFornecedor.trim()}`;
    }

    logger.info(`[PNCP] Buscando contratos: ${url}`);

    const response = await this.fetchWithRetry(url);

    if (!response.ok) {
      throw new Error(`Erro PNCP: ${response.status} ${response.statusText}`);
    }

    const data = (await response.json()) as PncpApiResponse;

    logger.success(`[PNCP] Página ${pagina}: ${data.data?.length || 0} contratos (total: ${data.totalRegistros})`);

    return data;
  }

  /**
   * Busca TODAS as páginas de contratos para um período
   * Retorna array com todos os contratos
   */
  static async buscarTodosContratos(
    dataInicial: string,
    dataFinal: string,
    tamanhoPagina: number = 100,
    cnpjOrgao?: string,
    cnpjFornecedor?: string
  ): Promise<PncpContract[]> {
    const todosContratos: PncpContract[] = [];
    let paginaAtual = 1;
    let paginasRestantes = 1;

    while (paginasRestantes > 0) {
      const response = await this.buscarContratos(
        dataInicial,
        dataFinal,
        paginaAtual,
        tamanhoPagina,
        cnpjOrgao,
        cnpjFornecedor
      );

      if (response.data && response.data.length > 0) {
        todosContratos.push(...response.data);
      }

      paginasRestantes = response.paginasRestantes;
      paginaAtual++;

      // Delay entre requisições para respeitar rate limit
      if (paginasRestantes > 0) {
        await this.delay(this.REQUEST_DELAY_MS);
      }
    }

    logger.success(`[PNCP] Coleta completa: ${todosContratos.length} contratos em ${paginaAtual - 1} páginas`);

    return todosContratos;
  }

  /**
   * Busca arquivos (PDFs) de um contrato específico
   * @param contractId O numeroControlePNCP do contrato
   */
  static async buscarArquivosDoContrato(contractId: string): Promise<PncpFile[]> {
    try {
      const { cnpj, ano, sequencial } = this.parseContractId(contractId);

      const url = `${this.BASE_URL_ARQUIVOS}/${cnpj}/contratos/${ano}/${sequencial}/arquivos`;

      logger.info(`[PNCP] Buscando arquivos para o contrato ${contractId}`);
      logger.info(`[PNCP] URL: ${url}`);

      const response = await this.fetchWithRetry(url);

      if (!response.ok) {
        if (response.status === 404) {
          logger.warn(`[PNCP] Nenhum arquivo encontrado para ${contractId}`);
          return [];
        }
        throw new Error(`Erro ao buscar arquivos: ${response.status}`);
      }

      const files = await response.json();

      if (!Array.isArray(files)) {
        logger.warn(`[PNCP] Resposta inesperada para arquivos de ${contractId}`);
        return [];
      }

      logger.success(`[PNCP] ${files.length} arquivos encontrados para ${contractId}`);

      return files.map((f: any) => ({
        sequencialDocumento: f.sequencialDocumento,
        titulo: f.titulo,
        tipoDocumentoNome: f.tipoDocumentoNome,
        url: f.url,
        dataPublicacaoPncp: f.dataPublicacaoPncp,
      }));
    } catch (error) {
      logger.error(`[PNCP] Erro ao buscar arquivos para ${contractId}`, error);
      return [];
    }
  }

  /**
   * Baixa o binário de um arquivo específico
   * @param contractId numeroControlePNCP
   * @param sequencialDocumento ID do documento
   */
  static async baixarArquivo(
    contractId: string,
    sequencialDocumento: string,
    directUrl?: string
  ): Promise<Buffer> {
    let url = directUrl;
    
    if (!url) {
      const { cnpj, ano, sequencial } = this.parseContractId(contractId);
      url = `${this.BASE_URL_ARQUIVOS}/${cnpj}/contratos/${ano}/${sequencial}/arquivos/${sequencialDocumento}`;
    }

    logger.info(`[PNCP] Baixando arquivo: ${url}`);

    const response = await this.fetchWithRetry(url);

    if (!response.ok) {
      throw new Error(`Erro ao baixar arquivo (${response.status}): ${url}`);
    }

    const buffer = await response.arrayBuffer();

    logger.success(`[PNCP] Arquivo baixado: ${buffer.byteLength} bytes`);

    return Buffer.from(buffer);
  }

  /**
   * Quebra o numeroControlePNCP em partes
   * Formato: CNPJ-2-sequencial/ano
   * Ex: 00394460000141-2-000001/2024
   */
  static parseContractId(id: string): ParsedContractId {
    const parts = id.split('-');
    if (parts.length < 3) {
      throw new Error(`Formato de ID PNCP inválido: ${id}`);
    }

    const cnpj = parts[0];
    const rest = parts[2]; // Parte após o "-2-"
    const subParts = rest.split('/');

    if (subParts.length < 2) {
      throw new Error(`Formato de ID PNCP inválido (falta ano): ${id}`);
    }

    return {
      cnpj,
      sequencial: subParts[0],
      ano: subParts[1],
    };
  }

  /**
   * Fetch com retry automático
   */
  private static async fetchWithRetry(
    url: string,
    retries: number = this.MAX_RETRIES
  ): Promise<Response> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        let requestUrl = url;
        
        // Na última tentativa, reduz temporariamente o limit de registros para no máximo 200
        if (attempt === retries && url.includes('tamanhoPagina=')) {
          requestUrl = url.replace(/tamanhoPagina=\d+/, (match) => {
            const val = parseInt(match.split('=')[1]);
            return val > 200 ? 'tamanhoPagina=200' : match;
          });
          logger.info(`[PNCP] Última tentativa: reduzindo limit de registros temporariamente. Nova URL: ${requestUrl}`);
        }

        const response = await fetch(requestUrl, {
          headers: {
            'User-Agent': 'ConectaContratos/1.0',
          },
        });

        // Se 429 (Too Many Requests), aguarda e tenta novamente
        if (response.status === 429) {
          const delayMs = attempt === 1 ? 5000 : 10000;
          logger.warn(`[PNCP] Rate limit (429). Aguardando ${delayMs}ms...`);
          lastError = new Error(`Rate limit: 429 Too Many Requests`);
          await this.delay(delayMs);
          continue;
        }

        // Se 500+, tenta novamente com backoff
        if (response.status >= 500) {
          const delayMs = attempt === 1 ? 5000 : 10000;
          logger.warn(`[PNCP] Erro servidor (${response.status}). Tentativa ${attempt}/${retries}. Aguardando ${delayMs}ms...`);
          lastError = new Error(`Erro servidor: HTTP ${response.status} ${response.statusText}`);
          await this.delay(delayMs);
          continue;
        }

        return response;
      } catch (error) {
        lastError = error as Error;
        const delayMs = attempt === 1 ? 5000 : 10000;
        logger.warn(`[PNCP] Erro de rede. Tentativa ${attempt}/${retries}. Aguardando ${delayMs}ms...`);
        await this.delay(delayMs);
      }
    }

    throw new Error(`[PNCP] Falha após ${retries} tentativas: ${lastError?.message || 'Erro desconhecido'}`);
  }

  private static delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
