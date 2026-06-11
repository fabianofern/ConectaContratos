import prisma from '../config/database';
import { PncpService } from './PncpService';
import { logger } from '../utils/logger';

export class ContractImportService {
  private static progress = {
    ativo: false,
    paginaAtual: 0,
    totalPaginas: 0,
    inseridos: 0,
    duplicados: 0,
    erros: 0
  };

  private static isCancelled = false;

  /**
   * Cancela a importação em curso
   */
  static cancelar() {
    this.isCancelled = true;
    logger.warn('[Import] Solicitação de cancelamento recebida.');
  }

  static getIsCancelled() {
    return this.isCancelled;
  }


  /**
   * Retorna o status atual da importação
   */
  static getStatus() {
    return this.progress;
  }

  /**
   * Importa contratos do PNCP para o banco local
   * @param dataInicial YYYYMMDD
   * @param dataFinal YYYYMMDD
   */
  static async importarContratos(
    dataInicial: string,
    dataFinal: string,
    filters: any = {}
  ): Promise<{ inseridos: number; duplicados: number; erro: number; totalPaginas: number; paginaAtual: number; totalRegistros: number }> {
    const stats = { inseridos: 0, duplicados: 0, erro: 0 };
    
    const singlePageOnly = filters.pagina !== undefined;
    let paginaAtual = parseInt(filters.pagina || '1');
    let paginasRestantes = 1;
    let totalPaginas = 1;
    let totalRegistros = 0;

    this.isCancelled = false;
    this.progress.ativo = true;
    this.progress.inseridos = 0;
    this.progress.duplicados = 0;
    this.progress.erros = 0;
    this.progress.paginaAtual = paginaAtual;
    this.progress.totalPaginas = 0;

    try {
      while (paginasRestantes > 0 && !this.isCancelled) {
        logger.info(`[Import] Iniciando captura da página ${paginaAtual} (de ${totalPaginas || '?'})...`);
        
        const response = await PncpService.buscarContratos(
          dataInicial, 
          dataFinal, 
          paginaAtual, 
          500, 
          filters.cnpjOrgao,
          filters.cnpjFornecedor
        );

        totalPaginas = response.totalPaginas;
        totalRegistros = response.totalRegistros;
        const numeroPagina = response.numeroPagina;
        
        // Cálculo inteligente e validação cruzada do total de chamadas restantes
        const paginasRestantesCalculadas = totalPaginas - numeroPagina;
        paginasRestantes = Math.max(0, Math.min(response.paginasRestantes, paginasRestantesCalculadas));

        this.progress.totalPaginas = totalPaginas;
        this.progress.paginaAtual = numeroPagina;

        logger.info(`[Import] Página ${numeroPagina} obtida. Total de páginas: ${totalPaginas}. Páginas restantes: ${paginasRestantes}.`);

        if (response.data && response.data.length > 0) {
          for (const contrato of response.data) {
            if (this.isCancelled) {
              logger.warn('[Import] Importação interrompida pelo usuário.');
              break;
            }

            try {
              // --- APLICAR FILTROS LOCAIS (Apenas se o filtro foi preenchido) ---
              if (filters.uf && filters.uf !== "" && contrato.unidadeOrgao?.ufSigla !== filters.uf) continue;
              
              if (filters.palavraChave && filters.palavraChave !== "") {
                const regex = new RegExp(filters.palavraChave, 'i');
                if (!regex.test(contrato.objetoContrato)) continue;
              }

              if (filters.esfera && filters.esfera !== "" && contrato.orgaoEntidade?.esferaId !== filters.esfera) continue;
              if (filters.poder && filters.poder !== "" && contrato.orgaoEntidade?.poderId !== filters.poder) continue;

              if (filters.valorMinimo && filters.valorMinimo !== "" && contrato.valorGlobal < parseFloat(filters.valorMinimo)) continue;
              if (filters.valorMaximo && filters.valorMaximo !== "" && contrato.valorGlobal > parseFloat(filters.valorMaximo)) continue;

              if (filters.categoriaProcessoId && filters.categoriaProcessoId !== "" && contrato.categoriaProcesso?.id !== parseInt(filters.categoriaProcessoId)) continue;
              // ------------------------------

              // Verifica se já existe
              const existente = await prisma.contract.findUnique({
                where: { numeroControlePNCP: contrato.numeroControlePNCP },
              });

              if (existente) {
                stats.duplicados++;
                this.progress.duplicados++;
                continue;
              }

              logger.info(`[Import] Salvando: ${contrato.numeroControlePNCP}`);
              
              await prisma.contract.create({
                data: {
                  numeroControlePNCP: contrato.numeroControlePNCP,
                  numeroControlePncpCompra: contrato.numeroControlePncpCompra,
                  nomeRazaoSocialFornecedor: contrato.nomeRazaoSocialFornecedor,
                  niFornecedor: contrato.niFornecedor,
                  tipoPessoa: (() => {
                    const tp = contrato.tipoPessoa?.toUpperCase() || 'PJ';
                    if (['PJ', 'PF', 'PE'].includes(tp)) return tp as any;
                    return 'PJ';
                  })(),
                  objetoContrato: contrato.objetoContrato,
                  valorGlobal: contrato.valorGlobal,
                  valorInicial: contrato.valorInicial,
                  dataAssinatura: new Date(contrato.dataAssinatura),
                  dataVigenciaInicio: contrato.dataVigenciaInicio ? new Date(contrato.dataVigenciaInicio) : null,
                  dataVigenciaFim: contrato.dataVigenciaFim ? new Date(contrato.dataVigenciaFim) : null,
                  dataPublicacaoPncp: contrato.dataPublicacaoPncp ? new Date(contrato.dataPublicacaoPncp) : null,
                  orgaoCnpj: contrato.orgaoEntidade.cnpj,
                  orgaoRazaoSocial: contrato.orgaoEntidade.razaoSocial,
                  esfera: ['F', 'E', 'M', 'D'].includes(contrato.orgaoEntidade.esferaId) ? (contrato.orgaoEntidade.esferaId as any) : 'F',
                  poder: ['E', 'L', 'J'].includes(contrato.orgaoEntidade.poderId) ? (contrato.orgaoEntidade.poderId as any) : 'E',
                  unidadeNome: contrato.unidadeOrgao?.nomeUnidade,
                  unidadeUf: contrato.unidadeOrgao?.ufSigla,
                  unidadeCodigoIbge: contrato.unidadeOrgao?.codigoIbge,
                  unidadeMunicipio: contrato.unidadeOrgao?.municipioNome,
                  tipoContrato: (() => {
                    const nome = contrato.tipoContrato?.nome?.toUpperCase() || '';
                    if (nome.includes('EMPENHO')) return 'EMPENHO';
                    if (nome.includes('CARTA')) return 'CARTA_CONTRATO';
                    return 'CONTRATO';
                  })() as any,
                  categoriaProcessoId: contrato.categoriaProcesso?.id || null,
                  jsonRaw: contrato as any,
                },
              });

              stats.inseridos++;
              this.progress.inseridos++;
            } catch (error) {
              logger.error(`Erro ao importar contrato ${contrato.numeroControlePNCP}`, error);
              stats.erro++;
              this.progress.erros++;
            }
          }
        }

        logger.success(`Página ${numeroPagina} concluída.`);

        if (singlePageOnly || paginasRestantes <= 0) {
          paginasRestantes = 0;
        } else {
          paginaAtual = numeroPagina + 1;
          // Delay entre requisições
          const delayMs = parseInt(process.env.REQUEST_DELAY_MS || '2000');
          await new Promise(resolve => setTimeout(resolve, delayMs));
        }
      }

      this.progress.ativo = false;

      return {
        inseridos: stats.inseridos,
        duplicados: stats.duplicados,
        erro: stats.erro,
        totalPaginas,
        paginaAtual,
        totalRegistros
      };
    } catch (error) {
      this.progress.ativo = false;
      logger.error('Erro na importação de contratos', error);
      throw error;
    }
  }

}
