export interface User {
  id: string;
  email: string;
  name: string;
  whatsapp?: string;
  plano: 'GRATUITO' | 'PRO' | 'ENTERPRISE';
  ativo: boolean;
  createdAt: string;
}

export interface Contract {
  id: string;
  numeroControlePNCP: string;
  numeroControlePncpCompra?: string;
  nomeRazaoSocialFornecedor: string;
  niFornecedor: string;
  tipoPessoa: 'PJ' | 'PF' | 'PE';
  objetoContrato: string;
  valorGlobal: number;
  valorInicial?: number;
  dataAssinatura: string;
  dataVigenciaInicio?: string;
  dataVigenciaFim?: string;
  dataPublicacaoPncp?: string;
  orgaoCnpj: string;
  orgaoRazaoSocial: string;
  unidadeUf?: string;
  unidadeMunicipio?: string;
  tipoContrato: string;
  categoriaProcessoId?: number;
  files?: ContractFile[];
}

export interface ContractFile {
  id: string;
  contractId: string;
  sequencialDocumento: string;
  titulo: string;
  tipoDocumento?: string;
  url?: string;
  downloaded: boolean;
  filePath?: string;
  extractedText?: string;
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: {
    message: string;
    statusCode: number;
  };
}

export interface PaginatedResponse<T> {
  contracts: T[];
  total: number;
  pagina: number;
  totalPaginas: number;
}

export interface KeywordTerm {
  id: string;
  keywordId: string;
  termo: string;
  createdAt: string;
}

export interface Keyword {
  id: string;
  nome: string;
  terms?: KeywordTerm[];
  createdAt: string;
  updatedAt: string;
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
