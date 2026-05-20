import axios from 'axios';

export interface CnpjLookupResult {
  nomeFantasia: string;
  razaoSocial: string;
  telefone?: string;
  email?: string;
  endereco?: string;
  situacao: string;
}

export class CnpjLookupService {
  private static lastRequestTime: number = 0;
  private static MIN_DELAY_MS: number = 25000; // 25 segundos entre requisições (rate limit da API pública)

  async lookup(cnpj: string): Promise<CnpjLookupResult> {
    const cleanCnpj = cnpj.replace(/[^\d]/g, '');
    
    // Fallback if URL is not defined, uses user requested URL
    const url = process.env.CNPJ_API_URL || 'https://publica.cnpj.ws/cnpj';
    
    // Rate Limiting (25s delay as requested)
    const now = Date.now();
    const timeSinceLastReq = now - CnpjLookupService.lastRequestTime;
    if (timeSinceLastReq < CnpjLookupService.MIN_DELAY_MS) {
      const waitTime = CnpjLookupService.MIN_DELAY_MS - timeSinceLastReq;
      console.log(`[CnpjLookupService] Aguardando ${waitTime}ms para respeitar o rate limit da API...`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
    
    try {
      CnpjLookupService.lastRequestTime = Date.now();
      const response = await axios.get(`${url}/${cleanCnpj}`);
      const data = response.data;
      
      // Mapeamento dos dados do cnpj.ws
      return {
        nomeFantasia: data.estabelecimento.nome_fantasia || data.razao_social,
        razaoSocial: data.razao_social,
        telefone: `${data.estabelecimento.ddd1} ${data.estabelecimento.telefone1}`,
        email: data.estabelecimento.email,
        endereco: `${data.estabelecimento.tipo_logradouro} ${data.estabelecimento.logradouro}, ${data.estabelecimento.numero} - ${data.estabelecimento.bairro}, ${data.estabelecimento.cidade.nome}/${data.estabelecimento.estado.sigla}`,
        situacao: data.estabelecimento.situacao_cadastral,
      };
    } catch (error) {
      console.error('Erro ao consultar CNPJ', error);
      throw new Error('Não foi possível consultar os dados do CNPJ no momento.');
    }
  }
}
