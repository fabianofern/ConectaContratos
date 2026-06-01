export interface User {
  id: string;
  email: string;
  name: string;
  whatsapp?: string;
  plano: 'GRATUITO' | 'PRO' | 'ENTERPRISE';
  ativo: boolean;
  createdAt: string;
  forcePasswordChange?: boolean;
  role?: 'ADMIN' | 'MEMBRO' | 'VISITANTE';
  status?: 'PENDENTE' | 'ATIVO' | 'INATIVO' | 'EXCLUIDO';
}

export type Permission =
  | 'BUSCAR_CONTRATOS'
  | 'SALVAR_OPORTUNIDADES'
  | 'GERENCIAR_CLIENTES'
  | 'CONFIGURAR_AUTOMACAO'
  | 'VER_LOG_ERROS'
  | 'VER_MONITORAMENTO'
  | 'CONFIGURAR_PALAVRAS_CHAVE'
  | 'GERENCIAR_EQUIPE';

export type MemberStatus = 'PENDENTE' | 'ATIVO' | 'INATIVO' | 'EXCLUIDO';
export type MemberRole = 'ADMIN' | 'MEMBRO' | 'VISITANTE';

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
  statusProcessamento: 'BRUTO' | 'PDF_BAIXADO' | 'TEXTO_EXTRAIDO' | 'CLASSIFICADO' | 'DISTRIBUIDO' | 'ERRO';
  jsonRaw: any;
  analisadoPorConfigs: string[];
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

export interface ColetaStats {
  periodo: string;
  total: number;
  status: 'concluido' | 'andamento' | 'erro';
}

// ==========================================
// AUTOMAÇÃO INTELIGENTE
// ==========================================

export interface AutomationConfig {
  id: string;
  userId: string;
  clientCompanyId: string;
  nome: string;
  ativa: boolean;
  horarioExecucao: string;
  diasSemana: string[];
  
  filtroPalavraObjeto?: string;
  filtroUF?: string;
  filtroEsfera?: string;
  filtroPoder?: string;
  filtroValorMin?: number;
  filtroValorMax?: number;
  filtroCategoria?: string;

  filtroBuscaLivre?: string;
  filtroPalavrasChave: string[];

  thresholdTermos: number;
  criarSePalavraDireta: boolean;
  maxOportunidades: number;
  ignorarAnalisados: boolean;

  ultimaExecucao?: Date | string;
  createdAt: Date | string;
  
  clientCompany?: ClientCompany;
}

export interface AutomationLog {
  id: string;
  configId: string;
  inicioExecucao: Date | string;
  fimExecucao?: Date | string;
  status: 'SUCESSO' | 'PARCIAL' | 'FALHA' | 'CANCELADO' | 'EM_ANDAMENTO';
  
  contratosBuscados: number;
  contratosFiltrados: number;
  pdfsBaixados: number;
  pdfsAnalisados: number;
  oportunidadesCriadas: number;
  quaseOportunidades: number;
  erros: number;
  
  detalhes?: string[];
  mensagemErro?: string;
  
  config?: AutomationConfig;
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

export type OpportunityStatus = 'NOVA' | 'EM_CONTATO' | 'EM_NEGOCIACAO' | 'GANHOU' | 'PERDEU' | 'ARQUIVADA';
export type ContactType = 'LIGACAO' | 'EMAIL' | 'VISITA' | 'WHATSAPP' | 'OUTRO';
export type ContactResult = 'AGUARDANDO_RETORNO' | 'INTERESSADO_PROPOSTA' | 'NAO_INTERESSADO' | 'NAO_ATENDEU' | 'RECADO_DEIXADO';

export interface Opportunity {
  id: string;
  userId: string;
  contractId: string;
  numeroControlePNCP: string;
  empresa: string;
  cnpj: string;
  clientCompanyId?: string;
  clientCompany?: ClientCompany;
  valorGlobal: number | string;
  objeto?: string;
  produto: string;
  valorEstimado: number | string;
  valorFechado?: number | string;
  estado: OpportunityStatus;
  dataCriacao: string;
  dataFechamento?: string;
  dataArquivamento?: string;
  anotacoes?: string;
  motivoPerda?: string;
  comissaoNota?: string;
  source?: string;
  automationLogId?: string;
  contatos: Contact[];
  lembretes?: Reminder[];
  createdAt: string;
  updatedAt: string;
}

export interface Contact {
  id: string;
  opportunityId: string;
  tipo: ContactType;
  data: string;
  resumo: string;
  resultado: ContactResult;
  proximoLembrete?: string;
  lembreteDescricao?: string;
  createdAt: string;
}

export interface Reminder {
  id: string;
  opportunityId: string;
  dataHora: string;
  descricao: string;
  concluido: boolean;
  createdAt: string;
  opportunity?: {
    empresa: string;
    produto: string;
    id: string;
  };
}

export interface ClientCompany {
  id: string;
  userId: string;
  nome: string;
  email: string;
  whatsapp?: string;
  produtosInteresse: string[];
  anotacoes?: string;
  ativo: boolean;
  createdAt: string;
  updatedAt: string;
}
