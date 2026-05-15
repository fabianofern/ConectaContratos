import { PncpContract } from './PncpService';

export interface ContractFilters {
  palavraChave?: string;
  tipoContrato?: string;
  uf?: string;
  municipio?: string;
  esfera?: string;
  poder?: string;
  valorMinimo?: number;
  valorMaximo?: number;
}

export class FilterService {
  /**
   * Aplica filtros em um array de contratos
   */
  static aplicarFiltros(
    contratos: PncpContract[],
    filtros: ContractFilters
  ): PncpContract[] {
    return contratos.filter(c => {
      // Palavra-chave no objeto
      if (filtros.palavraChave) {
        const palavraLower = filtros.palavraChave.toLowerCase();
        const objetoLower = (c.objetoContrato || '').toLowerCase();
        if (!objetoLower.includes(palavraLower)) return false;
      }

      // Tipo de contrato
      if (filtros.tipoContrato) {
        const tipo = c.tipoContrato?.nome?.toUpperCase() || '';
        if (!tipo.includes(filtros.tipoContrato.toUpperCase())) return false;
      }

      // UF
      if (filtros.uf) {
        const uf = c.unidadeOrgao?.ufSigla || '';
        if (uf.toUpperCase() !== filtros.uf.toUpperCase()) return false;
      }

      // Município
      if (filtros.municipio) {
        const municipio = c.unidadeOrgao?.municipioNome || '';
        if (!municipio.toLowerCase().includes(filtros.municipio.toLowerCase())) return false;
      }

      // Esfera
      if (filtros.esfera) {
        const esfera = c.orgaoEntidade?.esferaId || '';
        if (esfera.toUpperCase() !== filtros.esfera.toUpperCase()) return false;
      }

      // Poder
      if (filtros.poder) {
        const poder = c.orgaoEntidade?.poderId || '';
        if (poder.toUpperCase() !== filtros.poder.toUpperCase()) return false;
      }

      // Valor mínimo
      if (filtros.valorMinimo !== undefined) {
        const valor = c.valorGlobal || c.valorInicial || 0;
        if (valor < filtros.valorMinimo) return false;
      }

      // Valor máximo
      if (filtros.valorMaximo !== undefined) {
        const valor = c.valorGlobal || c.valorInicial || 0;
        if (valor > filtros.valorMaximo) return false;
      }

      return true;
    });
  }

  /**
   * Converte query params da URL para objeto de filtros
   */
  static parseQueryParams(query: any): ContractFilters {
    const filtros: ContractFilters = {};

    if (query.palavraChave) filtros.palavraChave = query.palavraChave as string;
    if (query.tipoContrato) filtros.tipoContrato = query.tipoContrato as string;
    if (query.uf) filtros.uf = query.uf as string;
    if (query.municipio) filtros.municipio = query.municipio as string;
    if (query.esfera) filtros.esfera = query.esfera as string;
    if (query.poder) filtros.poder = query.poder as string;
    if (query.valorMinimo) filtros.valorMinimo = parseFloat(query.valorMinimo as string);
    if (query.valorMaximo) filtros.valorMaximo = parseFloat(query.valorMaximo as string);

    return filtros;
  }
}
